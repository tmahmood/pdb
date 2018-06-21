// tslint:disable:no-bitwise
// tslint:disable:no-unused-expression
// {{{ imports and consts
import * as React from 'react';
import ReactTable from 'react-table';
import { Button, ButtonGroup, Col, Row } from 'reactstrap';

import ApprovalStatus from './ApprovalStatus';
import ButtonReviewParticipant from './ButtonReviewParticipant';
import CityCorpView from './CityCorpView';
import ConfirmAction from './ConfirmAction';
import DistrictView from './DistrictView';
import DivisionView from './DivisionView';
import ErrorBoundary from './ErrorBoundary';
import Filter from './Filter';
import MunicipalityView from './MunicipalityView';
import ParticipantDetails from './ParticipantDetails';
import SimpleDate from './SimpleDate';
import TableColumn from './TableColumn';
import ThanaView from './ThanaView';
import UnionView from './UnionView';
import UpazilaView from './UpazilaView';

const TEAM = 1;
const STAT = 2;
const ACTN = 4;
const ENAM = 8;
const EDAT = 16;
const NAME = 32;
const DESG = 64;
const PRTY = 128;
const ORGN = 256;
const COMT = 512;
const DIVS = 1024;
const DIST = 1 << 11;
const UPZL = 1 << 12;
const THAN = 1 << 13;
const CICR = 1 << 14;
const MUNC = 1 << 15;
const UNIN = 1 << 16;
const WARD = 1 << 17;
const AGE_ = 1 << 18;
const GEND = 1 << 19;
const PHON = 1 << 20;
const EMAL = 1 << 21;
const USER = 1 << 22;
const INST = 1 << 23;


const TEAM_ROLES = [
    "ROLE_MANAGER",
    "ROLE_STAGE_1",
    "ROLE_STAGE_2",
    'ROLE_TEAM_NJSJ',
    'ROLE_TEAM_FELLOWSHIP',
    'ROLE_TEAM_PARTY_TRAINING',
    'ROLE_TEAM_MNE',
];

const REL_FIELDS = ['eventName', 'eventDate',
    'designationName', 'organizationName',
    'partyName', 'committeeName'];
// }}}

class ParticipantListing extends React.Component<any, any> {

    // {{{ life cycle
    constructor(props: any) {
        super(props);
        this.fetchData = this.fetchData.bind(this);
        this.handleApprovalStatusSaveButton = this.handleApprovalStatusSaveButton.bind(this);
        this.handleFilterApply = this.handleFilterApply.bind(this);
        this.updateSelectedRows = this.updateSelectedRows.bind(this);
        this.updateFilters = this.updateFilters.bind(this);
        this.updateCurrentSelectedRow = this.updateCurrentSelectedRow.bind(this);
        this.toggleIsOpen = this.toggleIsOpen.bind(this);
        this.updateRejectedRow = this.updateRejectedRow.bind(this);
        this.getActions = this.getActions.bind(this);
        this.getActionColumns = this.getActionColumns.bind(this);
        this.onHideColumnClick = this.onHideColumnClick.bind(this);
        this.onMarkAsApprovedClick = this.onMarkAsApprovedClick.bind(this);
        this.state = {
            actionType: null,
            cSelected: [],
            cityCorps: null,
            currentSelectedRow: null,
            doneLoading: false,
            eventDates: [],
            filters: [],
            forMonth: this.procDate(new Date()),
            hasError: false,
            limit: localStorage.getItem('pageSize') == null ? 20 : localStorage.getItem('pageSize'),
            locations: null,
            municipalities: null,
            pageDetails: null,
            pages: 0,
            participants: [],
            rejected: {},
            rowSelected: false,
            selectedRows: { 'approve': [], 'reject': [] },
            showColumns: localStorage.getItem('showColumns') == null ? 4194303 : localStorage.getItem('showColumns'),
            thanas: null,
            unions: null,
        }
    }

    public componentDidCatch(error: any, errorInfo: any) {
        this.setState({
            doneLoading: false,
            error,
            errorInfo,
            hasError: true,
        });
    }

    public onHideColumnClick(target: any) {
        const item: number = target.value;
        let showColumns: number = this.state.showColumns;
        showColumns ^= item;
        localStorage.setItem('showColumns', String(showColumns));
        this.setState({ showColumns });
    }

    public componentWillMount() {
        this.update();
    }

    // }}}
    // {{{ updating
    public update() {
        fetch(this.props.apiLinks.allDivisions, { credentials: 'include' })
            .then((response: any) => {
                return response.json();
            })
            .then(json => {
                this.setState({
                    locations: this.buildLocationTree(json),
                })
            });
        fetch(this.props.apiLinks.cityCorporations, { credentials: 'include' })
            .then(response => response.json())
            .then(json => {
                this.setState({
                    cityCorps: this.buildCityCorporationTreeByDivisions(json),
                })
            });
        fetch(this.props.apiLinks.municipalities, { credentials: 'include' })
            .then(response => response.json())
            .then(json => {
                this.setState({
                    municipalities: this.buildMunicipalityTreeByDistricts(json._embedded.municipalities),
                })
            });
        fetch(this.props.apiLinks.unions, { credentials: 'include' })
            .then(response => response.json())
            .then(json => {
                this.setState({
                    unions: this.buildUnionTreeByUpazila(json._embedded.unions),
                })
            });
        fetch(this.props.apiLinks.thanas, { credentials: 'include' })
            .then(response => response.json())
            .then(json => {
                this.setState({
                    thanas: this.buildThanaTreeByDistricts(json._embedded.thanas),
                })
            });
    }

    public procDate(d: Date) {
        const mt = d.getMonth() + 1;
        const month: any = mt >= 10 ? mt : "0" + mt;
        return d.getFullYear() + "-" + month;
    }

    public updateRejectedRow(field: string, note: string) {
        const rejected: any = this.state.rejected;
        let colRejected: any = {};
        const pid: number = this.state.participants[this.state.currentSelectedRow].participantId;
        // already rejected?
        if (pid in this.state.rejected) {
            colRejected = this.state.rejected[pid].rejected;
        }
        // remove if removed
        if (field in colRejected) {
            delete colRejected[field];
        } else {
            // add this as rejected
            colRejected[field] = note;
        }
        rejected[pid] = {
            id: pid,
            rejected: colRejected
        }
        this.setState({ rejected });
    }

    public updateCurrentSelectedRow(index: number, actionType: string, extra: any) {
        if (actionType === 'review') {
            this.setState({
                actionType,
                currentSelectedRow: index,
                rowSelected: true,
            });
        } else if (actionType === 'delete') {
            localStorage.setItem('usePreviousUrl', 'no');
            const parent = this;
            const url = this.props.apiLinks.participantDelete + extra;
            fetch(url, { credentials: 'include', method: 'DELETE' })
                .then(response => {
                    parent.fetchData(parent.state.tableState, parent.state.reactTableInstance)
                })
        } else if (actionType === 'approve') {
            const parent = this;
            const url = this.props.apiLinks.participantApprove + extra;
            fetch(url, { credentials: 'include', method: 'patch' })
                .then(response => {
                    parent.fetchData(parent.state.tableState, parent.state.reactTableInstance)
                })

        } else {
            this.props.history.push(this.props.apiLinks.participantEdit + extra);
        }
    }

    public fetchData(state: any, instance: any) {
        let pageSize: string = state.pageSize;
        let page: string = state.page;
        let sorting: string = '';
        // check if we are coming back from edit page, if yes then we need to reload
        // the page where we were last time.
        if (localStorage.getItem('usePreviousUrl') !== 'yes') {
            const sortlist: string[] = [];
            const related: any = {
                committeeName: 'committee.name',
                designationName: 'designation.name',
                eventDate: 'event.eventDate',
                eventName: 'event.eventName',
                organizationName: 'organization.name',
                partyName: 'party.name',
            }
            state.sorted.map((elm: any) => {
                let s: string = '';
                if (REL_FIELDS.indexOf(elm.id) >= 0) {
                    s = related[elm.id];
                } else {
                    s = elm.id;
                }
                sortlist.push(`sort=${s},${!elm.desc ? "asc" : "desc"}`);
            });
            sorting = sortlist.join("&");
            // setter
            localStorage.setItem('pageSize', state.pageSize);
            localStorage.setItem('sorting', sorting);
            localStorage.setItem('page', state.page);
        } else {
            localStorage.setItem('usePreviousUrl', 'no');
            sorting = localStorage.getItem('sorting') || '';
            pageSize = localStorage.getItem('pageSize') || '0';
            page = localStorage.getItem('page') || '0';
            instance.setState({ 'page': page });
        }
        const filters = this.state.filters;
        // we have some filters
        let filterb64 = '';
        if (filters !== {}) {
            filterb64 = this.b64EncodeUnicode(JSON.stringify(filters));
        }
        this.loadPageData(page, pageSize, sorting, filterb64);
        this.setState({
            loading: true,
            reactTableInstance: instance,
            tableState: state,
        });
    }

    public whichUrlToUse(page: string, pageSize: string, sorting: string, filters?: string) {
        let url: string;
        if (this.props.pending) {
            url = `${this.props.apiLinks.allPending}?page=${page}&size=${pageSize}&${sorting}&filter=${filters}`;
        } else {
            url = `${this.props.apiLinks.allParticipants}?page=${page}&size=${pageSize}&${sorting}&filter=${filters}`;
        }
        return url
    }


    public b64EncodeUnicode(str: string) {
        return btoa(encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (match: any, p1: any) => {
            return String.fromCharCode(parseInt(p1, 16))
        }))
    }

    public loadPageData(page: string, pageSize: string, sorting: string, filterb64: string) {
        this.setState({ participants: [] });
        const url: string = this.whichUrlToUse(page, pageSize, sorting, filterb64);
        // first load participants
        fetch(url, { credentials: 'include' })
            .then(response => response.json())
            .then(json => {
                // we populate rejected dict with all participants, rejected or not
                const rejected: any = {};
                json._embedded.participants.map((pa: any) => {
                    rejected[pa.participantId] = {
                        id: pa.participantId,
                        rejected: {}
                    };
                });
                this.setState({
                    loading: false,
                    pageDetails: json.page,
                    pages: json.page.totalPages,
                    participants: json._embedded.participants,
                    rejected
                });
            }).catch((error) => {
                this.setState({ loading: false });
            });
        // find the rejected ones and highlight the rejected fields
        fetch(this.props.apiLinks.approvals, { credentials: 'include' })
            .then(response => response.json())
            .then(json => {
                const data = json._embedded.approvals;
                const rejected: any = this.state.rejected;
                const reviewedBy: any = [];
                data.forEach((elm: any) => {
                    // add user name who reviewed the data
                    if (reviewedBy.indexOf(elm.userName) < 0) {
                        reviewedBy.push(elm.userName);
                    }
                    if (elm.participantId in rejected) {
                        rejected[elm.participantId].rejected[elm.fieldName] = elm.note;
                    } else {
                        const r: any = {}
                        r[elm.fieldName] = elm.note;
                        rejected[elm.participantId] = {
                            id: elm.participantId,
                            rejected: r
                        }
                    }
                });
                this.setState({
                    rejected
                });
            });
    }

    public updateSelectedRows(id: any, isSelected: boolean, to: string) {
        const selectedRows = this.state.selectedRows;
        this.remove(selectedRows.approve, id);
        this.remove(selectedRows.reject, id);
        if (isSelected) {
            if (to === 'approve') {
                if (selectedRows.approve.indexOf(id) < 0) {
                    selectedRows.approve.push(id);
                }
            } else {
                if (selectedRows.reject.indexOf(id) < 0) {
                    selectedRows.reject.push(id);
                }
            }
        }
        this.setState({ selectedRows });
    }

    /// }}}
    // {{{ states
    public onMarkAsApprovedClick(participantId: number) {
        const rejected: any = this.state.rejected;
        rejected[participantId].rejected = {};
        this.setState(rejected);
    }

    public toggleIsOpen() {
        this.setState({
            rowSelected: !this.state.rowSelected,
        });
    }

    // }}}
    // {{{ others
    public remove(list: any, item: any) {
        const index = list.indexOf(item);
        if (index !== -1) {
            list.splice(index, 1);
        }
        return list;
    }

    public handleApprovalStatusSaveButton() {
        fetch(this.props.apiLinks.updateApprovalStatus, {
            body: JSON.stringify(this.state.rejected),
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            method: 'post',
        })
            .then(response => response.json())
            .then(json => {
                window.location.reload();
            });
    }

    // }}}
    // {{{ table view processing
    public getHeader(headerName: string, accessor: any, view?: any, width?: number) {
        const parent: any = this;
        const d: any = {
            Cell: (cellInfo: any) => {
                let vw: any = cellInfo.original[accessor];
                if (view) {
                    vw = view(cellInfo, parent.props);
                }
                return <TableColumn value={vw} fieldName={accessor}
                    id={cellInfo.original.participantId}
                    rejected={parent.state.rejected} />
            },
            Header: headerName,
            accessor,
        }
        if (width) {
            d.width = width;
        }
        return d;
    }

    public getActions(cellInfo: any) {
        const parent = this;
        const props = this.props;
        if (!props.pending) {
            return <span>{' - '}</span>
        }
        return <ButtonGroup>
            <ButtonReviewParticipant index={cellInfo.index} action="approve"
                updateCurrentSelectedRow={parent.updateCurrentSelectedRow}
                pending={props.pending} icon="fas fa-check" />{' '}
            <ButtonReviewParticipant index={cellInfo.index} action="review"
                updateCurrentSelectedRow={parent.updateCurrentSelectedRow}
                pending={props.pending} icon="fas fa-search" />{' '}
            <ButtonReviewParticipant index={cellInfo.index} action="edit" color="success"
                updateCurrentSelectedRow={parent.updateCurrentSelectedRow}
                pending={props.pending} icon="fas fa-edit"
                extra={cellInfo.original.participantId} />
            <ConfirmAction elmId={"deleteConfirm" + cellInfo.index}
                title={<i className="fas fa-trash" />}
                header="Delete Participant" body="Are you sure want to delete this entry?"
                btnConfirm='Delete Participant'
                index={cellInfo.index} action="delete"
                confirmAction={parent.updateCurrentSelectedRow}
                extra={cellInfo.original.participantId} />
        </ButtonGroup>
    }

    public checkField(whichField: number) {
        return (whichField & this.state.showColumns) === whichField;
    }

    public getActionColumns() {
        const parent = this;
        const cols = [];
        this.checkField(TEAM) && cols.push({ Header: 'Team', width: 60, accessor: 'roleName', Cell: (cellInfo: any) => cellInfo.value.replace("ROLE_TEAM_", '') });
        this.checkField(STAT) && cols.push({ Header: 'Status', accessor: 'approvalStatus', width: 80, Cell: (props: any) => <ApprovalStatus approvalStatus={props.value} /> });
        this.checkField(ACTN) && cols.push({ Header: 'Action', className: 'action', width: 120, Cell: parent.getActions });
        this.checkField(USER) && cols.push({ Header: 'User', accessor: 'userName', width: 80 });
        return cols;
    }

    public getEventColumns() {
        const cols = []
        this.checkField(ENAM) && cols.push(this.getHeader('Event Name', 'eventName'));
        this.checkField(EDAT) && cols.push(this.getHeader('Event Date', 'eventDate', (cellInfo: any, props: any) => <SimpleDate date={cellInfo.original.eventDate} />, 100));
        return cols;
    }

    public getThanaView(cellInfo: any) {
        const parent = this;
        return <ErrorBoundary><ThanaView thanas={parent.state.thanas}
            {...cellInfo.original}
            {...parent.props}
            locations={parent.state.locations} />
        </ErrorBoundary>
    }

    public getCityCorpView(cellInfo: any) {
        const parent = this;
        return <ErrorBoundary>
            <CityCorpView {...cellInfo.original} {...parent.props}
                locations={parent.state.locations}
                cityCorps={parent.state.cityCorps} />
        </ErrorBoundary>
    }

    public getMunicipalityView(cellInfo: any) {
        const parent = this;
        return <ErrorBoundary><MunicipalityView
            municipalities={parent.state.municipalities}
            {...cellInfo.original} {...parent.props}
            locations={parent.state.locations} />
        </ErrorBoundary>
    }

    public getUnionView(cellInfo: any) {
        const parent = this;
        return <ErrorBoundary><UnionView unions={parent.state.unions}
            {...cellInfo.original} {...parent.props}
            locations={parent.state.locations} /></ErrorBoundary>
    }

    public getParticipantColumns() {
        const parent = this;
        const props = parent.props;
        const cols = [];
        this.checkField(NAME) && cols.push(parent.getHeader('Name', 'name'));
        this.checkField(DESG) && cols.push(parent.getHeader('Designation', 'designationName'));
        this.checkField(PRTY) && cols.push(parent.getHeader('Party', 'partyName', undefined, 30));
        this.checkField(ORGN) && cols.push(parent.getHeader('Organization', 'organizationName'));
        this.checkField(COMT) && cols.push(parent.getHeader('Committee', 'committeeName', undefined, 70));
        this.checkField(DIVS) && cols.push(parent.getHeader('Division', 'divisionId', (cellInfo: any) => <DivisionView {...cellInfo.original} {...props} locations={this.state.locations} />));
        this.checkField(DIST) && cols.push(parent.getHeader('District', 'districtId', (cellInfo: any) => <DistrictView {...cellInfo.original} {...props} locations={this.state.locations} />));
        this.checkField(UPZL) && cols.push(parent.getHeader('Upazila', 'upazilaId', (cellInfo: any) => <UpazilaView  {...cellInfo.original} {...props} locations={this.state.locations} />));
        this.checkField(THAN) && cols.push(parent.getHeader('Thana', 'thanaId', (cellInfo: any) => parent.getThanaView(cellInfo)));
        this.checkField(CICR) && cols.push(parent.getHeader('City Corporation', 'citycorporationId', (cellInfo: any) => parent.getCityCorpView(cellInfo)));
        this.checkField(MUNC) && cols.push(parent.getHeader('Municipality', 'municipalityId', (cellInfo: any) => parent.getMunicipalityView(cellInfo)));
        this.checkField(UNIN) && cols.push(parent.getHeader('Union', 'unionId', (cellInfo: any) => parent.getUnionView(cellInfo)));
        this.checkField(WARD) && cols.push(parent.getHeader('Ward', 'ward', undefined, 30));
        this.checkField(INST) && cols.push(parent.getHeader('Institute', 'institutename', undefined, 30));
        this.checkField(AGE_) && cols.push(parent.getHeader('Age', 'age', undefined, 30));
        this.checkField(GEND) && cols.push(parent.getHeader('Gender', 'gender', undefined, 70));
        this.checkField(PHON) && cols.push(parent.getHeader('Phone', 'phone'));
        this.checkField(EMAL) && cols.push(parent.getHeader('Email', 'email'));
        return cols;
    }

    public showSaveChangesButton(props: any) {
        if (!props.pending || !props.userDetails) {
            return false;
        }
        // check if user have the roles that allows approval
        return TEAM_ROLES.map(
            (role: string) => props.userDetails.roles.indexOf(role) > -1
        ).some((elm: boolean) => elm)
    }
    /// }}}
    // {{{ rendering
    public render() {
        // failed to load table
        if (this.state.hasError) {
            return <div>Failed to load table</div>
        }
        const parent = this;
        const props = this.props;
        // prepare table and columns
        const columns = [
            { Header: 'Approval', headerClassName: 'header-class', columns: parent.getActionColumns() },
            { Header: 'Event', headerClassName: 'header-class', columns: parent.getEventColumns() },
            { Header: 'Party Member Details', headerClassName: 'header-class', columns: parent.getParticipantColumns() },
        ];
        const { pageDetails, data, ...state } = this.state;
        return <React.Fragment>
            {parent.showSaveChangesButton(props) && <div>
                <ButtonGroup>
                    <Button color="warning" onClick={this.handleApprovalStatusSaveButton} size="sm">
                        <i className="fas fa-save" />{' Update Rejected Participants'}
                    </Button>
                    <Button color="success" onClick={this.handleApprovalStatusSaveButton} size="sm">
                        <i className="fas fa-save" />{' Reject Marked and Approve All'}
                    </Button>
                </ButtonGroup>
                <hr />
            </div>}
            <Row>
                <Col md={2}>
                    <ButtonGroup>
                        <Button color="secondary" size="sm" value={TEAM} onClick={this.onHideColumnClick} active={parent.checkField(TEAM)}>Team</Button>
                        <Button color="secondary" size="sm" value={STAT} onClick={this.onHideColumnClick} active={parent.checkField(STAT)}>Status</Button>
                        <Button color="secondary" size="sm" value={ACTN} onClick={this.onHideColumnClick} active={parent.checkField(ACTN)}>Action</Button>
                        <Button color="secondary" size="sm" value={USER} onClick={this.onHideColumnClick} active={parent.checkField(USER)}>User</Button>
                    </ButtonGroup>
                </Col>
                <Col md={2}>
                    <ButtonGroup>
                        <Button color="secondary" size="sm" onClick={this.onHideColumnClick} value={ENAM} active={parent.checkField(ENAM)}>Event</Button>
                        <Button color="secondary" size="sm" onClick={this.onHideColumnClick} value={EDAT} active={parent.checkField(EDAT)}>Date</Button>
                    </ButtonGroup>
                </Col>
                <Col md={4}>
                    <ButtonGroup>
                        <Button color="secondary" size="sm" onClick={this.onHideColumnClick} value={NAME} active={parent.checkField(NAME)}>Name</Button>
                        <Button color="secondary" size="sm" onClick={this.onHideColumnClick} value={AGE_} active={parent.checkField(AGE_)}>Age</Button>
                        <Button color="secondary" size="sm" onClick={this.onHideColumnClick} value={GEND} active={parent.checkField(GEND)}>Gender</Button>
                        <Button color="secondary" size="sm" onClick={this.onHideColumnClick} value={PHON} active={parent.checkField(PHON)}>Phone</Button>
                        <Button color="secondary" size="sm" onClick={this.onHideColumnClick} value={EMAL} active={parent.checkField(EMAL)}>Email</Button>
                    </ButtonGroup>
                </Col>
                <Col md={2}>
                    <ButtonGroup>
                        <Button color="secondary" size="sm" onClick={this.onHideColumnClick} value={DESG} active={parent.checkField(DESG)}>Designation</Button>
                        <Button color="secondary" size="sm" onClick={this.onHideColumnClick} value={PRTY} active={parent.checkField(PRTY)}>Party</Button>
                        <Button color="secondary" size="sm" onClick={this.onHideColumnClick} value={ORGN} active={parent.checkField(ORGN)}>Organization</Button>
                        <Button color="secondary" size="sm" onClick={this.onHideColumnClick} value={COMT} active={parent.checkField(COMT)}>Committee</Button>
                    </ButtonGroup>
                </Col>
            </Row>
            <Row className="addSomeSpace">
                <Col md={4}>
                    <ButtonGroup>
                        <Button color="secondary" size="sm" onClick={this.onHideColumnClick} value={DIVS} active={parent.checkField(DIVS)}>Division</Button>
                        <Button color="secondary" size="sm" onClick={this.onHideColumnClick} value={NAME} active={parent.checkField(NAME)}>District</Button>
                    </ButtonGroup>
                </Col>
                <Col md={4}>
                    <ButtonGroup>
                        <Button color="secondary" size="sm" onClick={this.onHideColumnClick} value={UPZL} active={parent.checkField(UPZL)}>Upazila</Button>
                        <Button color="secondary" size="sm" onClick={this.onHideColumnClick} value={THAN} active={parent.checkField(THAN)}>Thana</Button>
                        <Button color="secondary" size="sm" onClick={this.onHideColumnClick} value={UNIN} active={parent.checkField(UNIN)}>Union</Button>
                        <Button color="secondary" size="sm" onClick={this.onHideColumnClick} value={WARD} active={parent.checkField(WARD)}>Ward</Button>
                    </ButtonGroup>
                </Col>
                <Col md={4}>
                    <ButtonGroup>
                        <Button color="secondary" size="sm" onClick={this.onHideColumnClick} value={CICR} active={parent.checkField(CICR)}>City Corporation</Button>
                        <Button color="secondary" size="sm" onClick={this.onHideColumnClick} value={MUNC} active={parent.checkField(MUNC)}>Municipality</Button>
                        <Button color="secondary" size="sm" onClick={this.onHideColumnClick} value={INST} active={parent.checkField(INST)}>Institute Name</Button>
                    </ButtonGroup>
                </Col>
            </Row>
            <div className="addSomeSpace">
                <ErrorBoundary><Filter updateFilters={this.updateFilters} {...props} onFilterApply={this.handleFilterApply} /></ErrorBoundary>
            </div>
            <Row>
                <Col md={12}>
                    <ReactTable data={state.participants} className="-striped -highlight"
                        loading={state.loading} columns={columns} pages={state.pages}
                        style={{ height: "500px" }}
                        defaultPageSize={state.limit} onFetchData={this.fetchData} manual={true}
                    />
                </Col>
            </Row>
            {(this.state.currentSelectedRow !== null && this.state.actionType === "review") &&
                <ParticipantDetails {...this.state.participants[this.state.currentSelectedRow]}
                    rowSelected={this.state.rowSelected}
                    toggleIsOpen={this.toggleIsOpen}
                    rejected={this.state.rejected}
                    {...this.props}
                    locations={this.state.locations}
                    cityCorps={this.state.cityCorps}
                    municipalities={this.state.municipalities}
                    unions={this.state.unions}
                    onMarkAsApprovedClick={this.onMarkAsApprovedClick}
                    updateRejectedRow={this.updateRejectedRow} />}
        </React.Fragment>
    }


    public updateFilters(filters: any) {
        this.setState({ filters });
    }

    // }}}
    // {{{ building data
    public buildLocationTree(locations: any) {
        const updatedLocations: any = {};
        for (const ii of Object.keys(locations)) {
            const location = locations[ii]
            const updatedLocation = { ...location };
            if (location.locations !== null) {
                updatedLocation.locations = this.buildLocationTree(location.locations);
            }
            updatedLocations[location.id] = updatedLocation;
        }
        return updatedLocations;
    }

    public buildCityCorporationTreeByDivisions(divisions: any) {
        const updatedCityCorpsTree: any = {};
        for (const ii of Object.keys(divisions)) {
            const division: any = divisions[ii];
            const updatedCityCorps: any = {};
            for (const kk of Object.keys(division.citycorporations)) {
                const cc = division.citycorporations[kk];
                updatedCityCorps[cc.id] = cc;
            }
            updatedCityCorpsTree[division.id] = {
                citycorporations: updatedCityCorps,
                id: division.id,
                name: ii,
            }
        }
        return updatedCityCorpsTree;
    }

    public buildMunicipalityTreeByDistricts(municipalities: any) {
        const updatedMunicipalityTree: any = {};
        for (const ii of Object.keys(municipalities)) {
            const municipality: any = municipalities[ii];
            const districtId: number = municipality.districtId;
            const municipalityId: number = municipality.municipalityId;
            if (!(districtId in updatedMunicipalityTree)) {
                updatedMunicipalityTree[districtId] = {};
            }
            updatedMunicipalityTree[districtId][municipalityId] = municipality;
        }
        return updatedMunicipalityTree;
    }

    public buildThanaTreeByDistricts(thanas: any) {
        const updatedThanaTree: any = {};
        for (const ii of Object.keys(thanas)) {
            const thana: any = thanas[ii];
            const districtId: number = thana.districtId;
            const thanaId: number = thana.thanaId;
            if (!(districtId in updatedThanaTree)) {
                updatedThanaTree[districtId] = {};
            }
            updatedThanaTree[districtId][thanaId] = thana;
        }
        return updatedThanaTree;
    }

    public buildUnionTreeByUpazila(unions: any) {
        const updatedUnionTree: any = {};
        for (const ii of Object.keys(unions)) {
            const union: any = unions[ii];
            const upazilaId: number = union.upazilaId;
            const unionId: number = union.unionId;
            if (!(upazilaId in updatedUnionTree)) {
                updatedUnionTree[upazilaId] = {};
            }
            updatedUnionTree[upazilaId][unionId] = union;
        }
        return updatedUnionTree;
    }

    public handleFilterApply(event: any) {
        this.fetchData(this.state.tableState, this.state.reactTableInstance)
    }
    // }}}
}

export default ParticipantListing;
