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
import EditParticipant from "./EditParticipant";
import SearchByAnything from "./SearchByAnything";
import {object} from "prop-types";
import {
    ACTN, AGE_,
    CICR,
    COMT,
    DESG,
    DIST, DIVS, EDAT,
    EEDT, EMAL, ENAM, GEND, initialState, INST, IParticipantListingState, MUNC, NAME, ORGN, PHON, PRTY, PTID,
    REL_FIELDS,
    RELATED, STAT, TEAM,
    TEAM_ROLES,
    THAN, UNIN, UPZL, USER,
    WARD
} from "./consts_participant_listing";
import {type} from "os";


class ParticipantListing extends React.Component<any, IParticipantListingState> {

    readonly state: IParticipantListingState = initialState;

    constructor(props: any) {
        super(props);
    }

    componentDidMount(): void {
        this.updateWindowDimensions();
        window.addEventListener('resize', this.updateWindowDimensions);
    }

    componentWillUnmount() {
        window.removeEventListener('resize', this.updateWindowDimensions);
    }

    updateWindowDimensions = () => {
        this.setState({windowWidth: window.innerWidth, windowHeight: window.innerHeight});
    };

    // events

    public closeEditWindow = (updatedParticipantData: any) => {
        let state = this.state;
        let rtData = state.reactTableInstance.state.data;
        let row_data = rtData[state.editing_row];
        let changes: number = 0;
        for (let k in updatedParticipantData) {
            if (row_data.hasOwnProperty(k)) {
                if (updatedParticipantData[k] !== row_data[k]) {
                    row_data[k] = updatedParticipantData[k];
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
        this.setState({showColumns});
    };

    public checkField = (whichField: number) => {
        return (whichField & this.state.showColumns) === whichField;
    };
    public showSearchFilterSelection = () => {
        this.setState({selectingFilter: !this.state.selectingFilter,});
    };

    public showReviewWindow = (index: number, actionType: string) => {
        this.setState({actionType, currentSelectedRow: index, rowSelected: true,});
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
            url = `${this.props.apiLinks.participantExportPending}?filter=${filters}&search=${this.state.searchString}`;
        } else {
            url = `${this.props.apiLinks.participantExportAll}?filter=${filters}&search=${this.state.searchString}`;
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

    public loadPageData(url: string) {
        this.setState({participants: null});
        // first load participants
        fetch(url, {credentials: 'include'})
            .then(response => response.json())
            .then((json: any) => {
                this.setState({
                    loading: false, pageDetails: json.page,
                    pages: json.page.totalPages,
                    participants: json._embedded.participants,
                    totalItems: json.page.totalElements
                });
            }).catch(() => {
            this.setState({loading: false});
        });
    }


    /// }}}
    // {{{ states
    onApprovalUpdate = (status: boolean) => {
        this.setState({
            rowSelected: !this.state.rowSelected,
            currentSelectedRow: null,
        }, () => {
            if (status) {
                this.refreshTable();
            }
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

    public onMarkAsApprovedClick = () => {
        fetch(this.props.apiLinks.markAllApproved, {
            body: JSON.stringify(this.state.participants.map((p: any) => p.participantId)),
            credentials: 'include',
            headers: {'Content-Type': 'application/json'},
            method: 'post',
        })
            .then(response => response.json())
    };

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
                return <TableColumn value={vw} fieldName={accessor} id={cellInfo.original.participantId}/>
            },
            Header: headerName,
            accessor,
        };
        d.width = width ? width : 180;
        return d;
    }

    public getParticipantColumns() {
        const parent = this;
        const cols = [];
        this.checkField(PTID) && cols.push({Header: '#', accessor: 'participantId', width: 80});
        this.checkField(TEAM) && cols.push({
            Header: 'Team',
            width: 60,
            accessor: 'roleName',
            Cell: (cellInfo: any) => cellInfo.value.replace("ROLE_TEAM_", '')
        });
        this.checkField(STAT) && cols.push({
            Header: 'Status',
            accessor: 'approvalStatus',
            width: 80,
            Cell: (props: any) => <ApprovalStatus approvalStatus={props.value}/>
        });
        this.checkField(ACTN) && cols.push({
            Header: 'Action', className: 'action', width: 160,
            Cell: (props: any) => <ParticipantAction userDetails={this.props.userDetails} cellInfo={props}
                                                     rejected={parent.state.rejected} {...parent.props}
                                                     showEditWindow={parent.showEditWindow}
                                                     refreshTable={parent.refreshTable}
                                                     showReviewWindow={parent.showReviewWindow}
            />
        });
        this.checkField(USER) && cols.push({Header: 'User', accessor: 'userName', width: 140});
        this.checkField(ENAM) && cols.push(this.getHeader('Event Name', 'eventName', undefined, 350));
        this.checkField(EDAT) && cols.push(this.getHeader('Event Date', 'eventDate', (cellInfo: any, props: any) =>
            <SimpleDate date={cellInfo.original.eventDate}/>, 160));
        this.checkField(EEDT) && cols.push(this.getHeader('Event End Date', 'eventEndDate', (cellInfo: any, props: any) =>
            <SimpleDate date={cellInfo.original.eventEndDate}/>, 160));
        this.checkField(NAME) && cols.push(parent.getHeader('Name', 'name', undefined, 350));
        this.checkField(DESG) && cols.push(parent.getHeader('Designation', 'designationName', undefined, 350));
        this.checkField(PRTY) && cols.push(parent.getHeader('Party', 'partyName', undefined, 30));
        this.checkField(ORGN) && cols.push(parent.getHeader('Organization', 'organizationName', undefined, 350));
        this.checkField(COMT) && cols.push(parent.getHeader('Committee', 'committeeName', undefined, 280));
        this.checkField(DIVS) && cols.push(parent.getHeader('Division', 'divisionName'));
        this.checkField(DIST) && cols.push(parent.getHeader('District', 'districtName'));
        this.checkField(UPZL) && cols.push(parent.getHeader('Upazila', 'upazilaName'));
        this.checkField(THAN) && cols.push(parent.getHeader('Thana', 'thanaName'));
        this.checkField(CICR) && cols.push(parent.getHeader('City Corporation', 'citycorporationName'));
        this.checkField(MUNC) && cols.push(parent.getHeader('Municipality', 'municipalityName'));
        this.checkField(UNIN) && cols.push(parent.getHeader('Union', 'unionName'));
        this.checkField(WARD) && cols.push(parent.getHeader('Ward', 'ward', undefined, 70));
        this.checkField(INST) && cols.push(parent.getHeader('Institute', 'instituteName', undefined, 70));
        this.checkField(AGE_) && cols.push(parent.getHeader('Age', 'age', undefined, 70));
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
        let tableHeight = (state.windowHeight - 200) + "px";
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
                        <ReactTable data={state.participants || []}
                                    loading={state.loading} columns={columns} pages={state.pages}
                                    style={{height: tableHeight}}
                                    defaultPageSize={state.limit} onFetchData={this.fetchData} manual={true}
                        />
                    </ErrorBoundary>
                </Col>
                {state.editing &&
                <Col md={10} className="borderAdded">
                    <EditParticipant {...this.props} id={state.editing_id} doneEditing={this.closeEditWindow}/>
                </Col>
                }
            </Row>
            <Row>
            </Row>
            {this.state.currentSelectedRow !== null &&
            <RejectField {...this.state.participants[this.state.currentSelectedRow]}
                         {...this.props}
                         show={this.state.rowSelected}
                         onApprovalUpdate={this.onApprovalUpdate}
                         target={this.state.currentSelectedRow}/>}
        </React.Fragment>
    }

    private changeColorBasedOnFiltering() {
        let keys = Object.keys(this.state.filters);
        for (let i in keys) {
            let v = this.state.filters[keys[i]];
            if (typeof v == "object") {
                if (v.hasOwnProperty('length') && v.length > 0) {
                    return "primary";
                }
            } else if (v !== '' && v !== undefined) {
                return "primary";
            }
        }
        return "secondary";
    }
}

export default ParticipantListing;
