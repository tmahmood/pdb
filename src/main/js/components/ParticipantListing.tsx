// tslint:disable:no-bitwise
// tslint:disable:no-unused-expression
// {{{ imports and consts
import * as React from 'react';
import ReactTable from 'react-table';
import {Button, ButtonGroup, Col, Row} from 'reactstrap';

import ApprovalStatus from './ApprovalStatus';
import ErrorBoundary from './ErrorBoundary';
import Filter from './Filter';
import SimpleDate from './SimpleDate';
import TableColumn from './TableColumn';
import ParticipantAction from './ParticipantAction';
import RejectField from './RejectField';
import ColumnVisibility from './ColumnVisibility'
import NewEntryForm from "./NewEntryForm";
import SearchByAnything from "./SearchByAnything";
import {object} from "prop-types";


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
const PTID = 1 << 24;
const EEDT = 1 << 25;

const TEAM_ROLES = [
    "ROLE_MANAGER", "ROLE_STAGE_1", "ROLE_STAGE_2", 'ROLE_TEAM_NJSJ',
    'ROLE_TEAM_FELLOWSHIP', 'ROLE_TEAM_PARTY_TRAINING', 'ROLE_TEAM_MNE',
];

const REL_FIELDS = [
    'eventName', 'eventDate', 'designationName',
    'organizationName', 'partyName', 'committeeName',
    'participantId', 'divisionName', 'districtName',
    'upazilaName', 'unionName', 'municipalityName',
    'citycorporationName', 'thanaName',
];
// }}}
//

const RELATED: any = {
    eventName: 'event.eventName', eventDate: 'event.eventDate', editing_id: null,
    committeeName: 'committee.name', designationName: 'designation.name', organizationName: 'organization.name',
    partyName: 'party.name', participantId: 'id', divisionName: 'division.name',
    districtName: 'district.name', upazilaName: 'upazila.name', unionName: 'union.name',
    municipalityName: 'municipality.name', citycorporationName: 'citycorporation.name', thanaName: 'thana.name',
}

interface IParticipantListingState {
    actionType: any,
    error?: any,
    errorInfo?: any,
    cityCorps: any,
    currentSelectedRow: any,
    doneLoading: boolean,
    editing: boolean,
    editing_id?: string,
    editing_row?: number,
    filters?: { [id: string]: any },
    hasError: boolean,
    limit: number,
    locations: any,
    municipalities: any,
    pageDetails: any,
    pages: number,
    participants?: any,
    rejected: any,
    rowSelected: boolean,
    selectedRows?: any,
    selectingFilter: boolean,
    showColumns: number,
    thanas: any,
    loading?: boolean,
    tableState?: any,
    reactTableInstance?: any,
    totalItems: number,
    searchString?: string,
}

const initialState:IParticipantListingState = {
    actionType: null,
    selectingFilter: false,
    loading: true,
    cityCorps: null,
    currentSelectedRow: null,
    doneLoading: false,
    filters: JSON.parse(localStorage.getItem('filtering')) || {},
    hasError: false,
    limit: localStorage.getItem('pageSize') == null ? 20 : +localStorage.getItem('pageSize'),
    locations: null,
    municipalities: null,
    pageDetails: null,
    pages: 0,
    rejected: {},
    rowSelected: false,
    selectedRows: { 'approve': [], 'reject': [] },
    showColumns: localStorage.getItem('showColumns') == null ? 33554431 : +localStorage.getItem('showColumns'),
    thanas: null,
    participants: null,
    totalItems: 0,
    editing: false,
};

class ParticipantListing extends React.Component<any, IParticipantListingState> {

    readonly state: IParticipantListingState = initialState;

    // events

    public closeEditWindow = (updated_participant_data: any) => {
        let state = this.state;
        let rtData = state.reactTableInstance.state.data;
        let row_data = rtData[state.editing_row];
        let changes: number = 0;
        for (let k in updated_participant_data) {
            if (row_data.hasOwnProperty(k)) {
                if (updated_participant_data[k] !== row_data[k]) {
                    row_data[k] = updated_participant_data[k];
                    changes++;
                }
            }
        }
        rtData[state.editing_row] = row_data;
        if (changes > 0) {
            state.reactTableInstance.setState({data: rtData});
        }
        this.setState({editing: false, editing_id: null, editing_row: null});
    };

    public showEditWindow = (index: number, id: string) => {
        this.setState({editing: true, editing_id: id, editing_row: index})
    };

    public updateFilters = (filters: any) => {
        this.setState({filters});
    };

    public onHideColumnClick = (event: any) => {
        const item: number = event.target.value;
        let showColumns: number = this.state.showColumns;
        showColumns ^= item;
        localStorage.setItem('showColumns', String(showColumns));
        this.setState({ showColumns });
    };

    public checkField = (whichField: number) => { return (whichField & this.state.showColumns) === whichField; } 
    public showSearchFilterSelection = () => { this.setState({ selectingFilter: !this.state.selectingFilter, }); }

    public showReviewWindow = (index:number, actionType:string) => {
        this.setState({ actionType, currentSelectedRow: index, rowSelected: true, });
    };

    public updateRejectedRow = (field: string, note: string) => {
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
        };
        this.setState({ rejected });
    };

    // end events
    public fetchData = (state: any, instance: any) => {
        let pageSize: string = state.pageSize;
        let page: string = state.page;
        let sorting: string = '';
        // check if we are coming back from edit page, if yes then we need to reload
        // the page where we were last time.
        if (localStorage.getItem('usePreviousUrl') !== 'yes') {
            sorting = this.getSorting(state);
            localStorage.setItem('pageSize', state.pageSize);
            localStorage.setItem('sorting', sorting);
            localStorage.setItem('page', state.page);
        } else {
            localStorage.setItem('usePreviousUrl', 'no');
            sorting = localStorage.getItem('sorting') || 'sort=id,asc';
            pageSize = localStorage.getItem('pageSize') || '0';
            page = localStorage.getItem('page') || '0';
            instance.setState({'page': page});
        }
        let filterB64 = this.getFiltering();
        const url: string = this.whichUrlToUse(page, pageSize, sorting, filterB64);
        this.loadPageData(url);
        this.setState({
            loading: true,
            reactTableInstance: instance,
            tableState: instance.state,
        });
    };

    // }}}
    // {{{ updating

    public componentDidCatch(error: any, errorInfo: any) {
        this.setState({doneLoading: false, error, errorInfo, hasError: true,});
    }

    public getFiltering() {
        const filters = this.state.filters;
        // we have some filters
        if (filters !== {}) {
            return this.b64EncodeUnicode(JSON.stringify(filters));
        }
        return '';
    }

    static procDate(d: Date) {
        const mt = d.getMonth() + 1;
        const month: any = mt >= 10 ? mt : "0" + mt;
        return d.getFullYear() + "-" + month;
    }

    public exportCurrentFilter = (event: any) => {
        const filters = this.getFiltering();
        let url: string = '';
        if (this.props.pending) {
            url = `${this.props.apiLinks.participantExportPending}?filter=${filters}`;
        } else {
            url = `${this.props.apiLinks.participantExportAll}?filter=${filters}`;
        }
        window.open(url, '_blank');
    };

    public getSorting(state: any) {
        const sortList: string[] = [];
        state.sorted.map((elm: any) => {
            let s: string = '';
            if (REL_FIELDS.indexOf(elm.id) >= 0) {
                s = RELATED[elm.id];
            } else {
                s = elm.id;
            }
            if (s !== undefined) {
                sortList.push(`sort=${s},${!elm.desc ? "asc" : "desc"}`);
            }
        });
        if (sortList.length > 0) {
            return sortList.join('&');
        } else {
            return 'sort=id,asc';
        }
    }

    public b64EncodeUnicode(str: string) {
        return btoa(encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (match: any, p1: any) => {
            return String.fromCharCode(parseInt(p1, 16))
        }))
    }

    public fetchJSONData(url: string, onReceive:any) {
        return fetch(url, { credentials: 'include' })
            .then(response => response.json())
            .then(json => onReceive(json));
    }

    public loadPageData(url: string) {
        this.setState({ participants: null });
        // first load participants
        this.fetchJSONData(url, (json: any) => {
                this.setState({
                    loading: false, pageDetails: json.page,
                    pages: json.page.totalPages,
                    participants: json._embedded.participants,
                    totalItems: json.page.totalElements
                });
            }).catch((error) => {
                this.setState({ loading: false });
            });
        // find the rejected ones and highlight the rejected fields
        this.fetchJSONData(this.props.apiLinks.approvals, (json:any) => {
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
            this.setState({ rejected });
        });
    }

    public updateSelectedRows = (id: any, isSelected: boolean, to: string) => {
        const selectedRows = this.state.selectedRows;
        ParticipantListing.remove(selectedRows.approve, id);
        ParticipantListing.remove(selectedRows.reject, id);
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
    };

    /// }}}
    // {{{ states
    public toggleIsOpen = () => {
        if (this.state.currentSelectedRow >= 0 && this.props.userDetails.roles.indexOf('ROLE_DATA_ENTRY') < 0) {
            const pid: number = this.state.participants[this.state.currentSelectedRow].participantId;
            if (pid in this.state.rejected) {
                let d:any = {};
                d[pid] = this.state.rejected[pid];
                fetch(this.props.apiLinks.updateApprovalStatus, {
                    body: JSON.stringify(d),
                    credentials: 'include',
                    headers: { 'Content-Type': 'application/json' },
                    method: 'post',
                })
                .then(response => {
                    response.json();
                    let rejected = this.state.rejected;
                    delete rejected[pid];
                    this.setState({ rejected });
                })
                .then(json => this.refreshTable());
            }
        }
        this.setState({
            rowSelected: !this.state.rowSelected,
            currentSelectedRow: null,
        });
    };

    // }}}
    // {{{ others
    static remove(list: any, item: any) {
        const index = list.indexOf(item);
        if (index !== -1) {
            list.splice(index, 1);
        }
        return list;
    }

    public onMarkAsApprovedClick = (event:any) => {
        fetch(this.props.apiLinks.markAllApproved, {
            body: JSON.stringify(this.state.participants.map((p:any)=> p.participantId)),
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            method: 'post',
        })
        .then(response => response.json())
        .then(json => this.refreshTable());
    };

    // }}}
    // {{{ table view processing
    public getHeader(headerName: string, accessor: any, view?: any, width?: number) {
        const parent: any = this;
        const d: any = {
            Cell: (cellInfo: any) => {
                let vw: any = cellInfo.original[accessor];
                if (view) { vw = view(cellInfo, parent.props); }
                return <TableColumn value={vw} fieldName={accessor} id={cellInfo.original.participantId} />
            },
            Header: headerName,
            accessor,
        };
        if (width) {
            d.width = width;
        }
        return d;
    }

    public getParticipantColumns() {
        const parent = this;
        const cols = [];
        this.checkField(PTID) && cols.push({Header: '#', accessor: 'participantId', width: 80});
        this.checkField(TEAM) && cols.push({ Header: 'Team', width: 60, accessor: 'roleName', Cell: (cellInfo: any) => cellInfo.value.replace("ROLE_TEAM_", '') });
        this.checkField(STAT) && cols.push({ Header: 'Status', accessor: 'approvalStatus', width: 80, Cell: (props: any) => <ApprovalStatus approvalStatus={props.value} /> });
        this.checkField(ACTN) && cols.push({
            Header: 'Action', className: 'action', width: 160,
            Cell: (props: any) => <ParticipantAction userDetails={this.props.userDetails} cellInfo={props}
                                                     rejected={parent.state.rejected} {...parent.props}
                                                     showEditWindow={parent.showEditWindow}
                                                     refreshTable={parent.refreshTable}
                                                     showReviewWindow={parent.showReviewWindow}
            />
        });
        this.checkField(USER) && cols.push({ Header: 'User', accessor: 'userName', width: 80 });
        this.checkField(ENAM) && cols.push(this.getHeader('Event Name', 'eventName'));
        this.checkField(EDAT) && cols.push(this.getHeader('Event Date', 'eventDate', (cellInfo: any, props: any) => <SimpleDate date={cellInfo.original.eventDate} />, 100));
        this.checkField(EEDT) && cols.push(this.getHeader('Event End Date', 'eventEndDate', (cellInfo: any, props: any) =>
            <SimpleDate date={cellInfo.original.eventEndDate}/>, 100));
        this.checkField(NAME) && cols.push(parent.getHeader('Name', 'name'));
        this.checkField(DESG) && cols.push(parent.getHeader('Designation', 'designationName'));
        this.checkField(PRTY) && cols.push(parent.getHeader('Party', 'partyName', undefined, 30));
        this.checkField(ORGN) && cols.push(parent.getHeader('Organization', 'organizationName'));
        this.checkField(COMT) && cols.push(parent.getHeader('Committee', 'committeeName', undefined, 70));
        this.checkField(DIVS) && cols.push(parent.getHeader('Division', 'divisionName'));
        this.checkField(DIST) && cols.push(parent.getHeader('District', 'districtName'));
        this.checkField(UPZL) && cols.push(parent.getHeader('Upazila', 'upazilaName'));
        this.checkField(THAN) && cols.push(parent.getHeader('Thana', 'thanaName'));
        this.checkField(CICR) && cols.push(parent.getHeader('City Corporation', 'citycorporationName'));
        this.checkField(MUNC) && cols.push(parent.getHeader('Municipality', 'municipalityName'));
        this.checkField(UNIN) && cols.push(parent.getHeader('Union', 'unionName'));
        this.checkField(WARD) && cols.push(parent.getHeader('Ward', 'ward', undefined, 30));
        this.checkField(INST) && cols.push(parent.getHeader('Institute', 'instituteName', undefined, 30));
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

    public onClearFilter() {
        let filters = {};
        localStorage.setItem('filtering', JSON.stringify({}));
        this.setState({filters}, this.refreshTable);
    }

    searchParticipantByKeyword = (keyword: string) => {
        this.setState({
            searchString: keyword
        }, this.refreshTable);
    };

    /// }}}

    public whichUrlToUse(page: string, pageSize: string, sorting: string, filters?: string) {
        let url: string;
        if (this.props.pending) {
            url = `${this.props.apiLinks.allPending}?page=${page}&size=${pageSize}&${sorting}&filter=${filters}`;
        } else if (this.props.trash) {
            url = `${this.props.apiLinks.listingTrash}?page=${page}&size=${pageSize}&${sorting}&filter=${filters}`;
        } else {
            url = `${this.props.apiLinks.allParticipants}?page=${page}&size=${pageSize}&${sorting}&filter=${filters}`;
        }
        if (this.state.searchString !== '' && this.state.searchString !== undefined) {
            url = `${url}&search=${this.state.searchString}`;
        }
        return url
    }

    // }}}
    // {{{ building data
    public refreshTable = (event?: any) => {
        this.fetchData(this.state.tableState, this.state.reactTableInstance)
    };
    // }}}

    // {{{ rendering
    public render() {
        // failed to load table
        if (this.state.hasError) {
            return <div>Failed to load table</div>
        }
        const parent = this;
        const props = this.props;
        // prepare table and columns
        const columns = parent.getParticipantColumns();
        const {...state} = this.state;
        return <React.Fragment>
            <Row>
                <Col md={4}>
                    <ButtonGroup>
                        {!props.trash &&
                        <React.Fragment>
                            <Button size="sm" id="SearchFilterBtn" onClick={this.showSearchFilterSelection}
                                    color={this.changeColorBasedOnFiltering()}><i
                                className="fas fa-search"/>{' '}Filter</Button>
                            {' '}
                        </React.Fragment>
                        }
                        <Button size="sm" onClick={this.exportCurrentFilter} color="secondary"><i
                            className="fas fa-save"/>{' '}Export</Button>
                        {!props.trash && <React.Fragment>
                            <Filter updateFilters={this.updateFilters} {...props}
                                    toggle={this.showSearchFilterSelection}
                                    selectedFilters={this.state.filters}
                                    onFilterApply={this.refreshTable}
                                    target="SearchFilterBtn"
                                    show={this.state.selectingFilter}/>{' '}
                        </React.Fragment>}
                        {parent.showSaveChangesButton(props) && <ButtonGroup>
                            <Button color="success" onClick={this.onMarkAsApprovedClick} size="sm">
                                <i className="fas fa-check"/>{' '}Approve all in this page
                            </Button></ButtonGroup>}
                    </ButtonGroup>
                </Col>
                <Col md={4}>
                    {!props.trash && <SearchByAnything {...props} setSearchString={this.searchParticipantByKeyword}/>}
                </Col>
                <Col md={4}>
                    <span className='statusOnRight'>Total Participants Found: {this.state.totalItems}</span>
                </Col>
            </Row>
            <Row className="addSomeSpace">
                <ColumnVisibility checkField={this.checkField} onHideColumnClick={this.onHideColumnClick}/>
            </Row>
            <div>
            </div>
                <Row className="addSomeSpace">
                    <Col md={state.editing ? 2 : 12}>
                        <ErrorBoundary>
                            <ReactTable data={state.participants || []} className="-highlight"
                                        loading={state.loading} columns={columns} pages={state.pages}
                                        style={{height: "600px"}}
                                        defaultPageSize={state.limit} onFetchData={this.fetchData} manual={true}
                            />
                        </ErrorBoundary>
                    </Col>
                    {state.editing &&
                    <Col md={10} className="borderAdded">
                        <NewEntryForm {...this.props} id={state.editing_id} doneEditing={this.closeEditWindow}/>
                    </Col>
                    }
                </Row>
            <Row>
            </Row>
            {this.state.currentSelectedRow !== null && <RejectField show={this.state.rowSelected} toggle={this.toggleIsOpen}
                                                                    target={this.state.currentSelectedRow} {...this.state.participants[this.state.currentSelectedRow]}
                                                                    rejected={this.state.rejected} {...this.props}
                                                                    updateRejectedRow={this.updateRejectedRow}
                    />}
        </React.Fragment>
    }

    private changeColorBasedOnFiltering() {
        let keys = Object.keys(this.state.filters);
        for (let i in keys) {
            let v = this.state.filters[keys[i]];
            if(v !== '' && v !== undefined && (v.hasOwnProperty('length') && v.length > 0)) {
                return "primary";
            }
        }
        return "secondary";
    }
}

export default ParticipantListing;
