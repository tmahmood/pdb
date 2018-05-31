// {{{ imports and consts
import * as React from 'react';
import {Row, Col, Table, Input, Label, Button, ButtonGroup} from 'reactstrap';
import {Dropdown, DropdownItem, DropdownMenu, DropdownToggle} from 'reactstrap';
import ReactTable from 'react-table';
import ApprovalStatus from './ApprovalStatus';
import DivisionView from './DivisionView';
import DistrictView from './DistrictView';
import UpazilaView from './UpazilaView';
import MunicipalityView from './MunicipalityView';
import ThanaView from './ThanaView';
import CityCorpView from './CityCorpView';
import UnionView from './UnionView';
import ButtonReviewParticipant from './ButtonReviewParticipant';
import ParticipantDetails from './ParticipantDetails';
import SimpleDate from './SimpleDate';
import TableColumn from './TableColumn';
import ErrorBoundary from './ErrorBoundary';
import ConfirmAction from './ConfirmAction';
import Filter from './Filter';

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

const MONTHS = [ "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul",
                "Aug", "Sep", "Oct", "Nov", "Dec", ]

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
const ALL_PARTICIPANTS = "/pdb/api/participants/byrole";
// }}}

class ParticipantListing extends React.Component<any, any> {

    // {{{ lifecycle
    constructor(props:any) {
        super(props);
        var self:any = this;
        this.handleMonthSelection = this.handleMonthSelection.bind(this);
        this.fetchData = this.fetchData.bind(this);
        this.handleApprovalStatusSaveButton = this.handleApprovalStatusSaveButton.bind(this);
        this.updateSelectedRows = this.updateSelectedRows.bind(this);
        this.updateCurrentSelectedRow = this.updateCurrentSelectedRow.bind(this);
        this.toggleIsOpen = this.toggleIsOpen.bind(this);
        this.updateRejectedRow = this.updateRejectedRow.bind(this);
        this.getActions = this.getActions.bind(this);
        this.getActionColumns = this.getActionColumns.bind(this);
        this.onHideColumnClick = this.onHideColumnClick.bind(this);
        this.onMarkAsApprovedClick = this.onMarkAsApprovedClick.bind(this);
        this.state = {
            forMonth: this.procDate(new Date()),
            filters: {},
            eventDates: [],
            hasError: false,
            doneLoading: false,
            rowSelected: false,
            showColumns: localStorage.getItem('showColumns') == null ? 4194303 : localStorage.getItem('showColumns'),
            cSelected: [],
            actionType: null,
            participants: [],
            pageDetails: null,
            pages: 0,
            limit: localStorage.getItem('pageSize') == null ? 20 : localStorage.getItem('pageSize'),
            currentSelectedRow: null,
            locations: null,
            unions: null,
            thanas: null,
            cityCorps: null,
            municipalities: null,
            selectedRows: {
                'approve': [],
                'reject': []
            },
            rejected: {},
        }
    }

    componentDidCatch(error:any, errorInfo:any) {
        this.setState({
            hasError: true,
            doneLoading: false,
            error: error,
            errorInfo: errorInfo
        });
    }

    onHideColumnClick(item:number) {
        var showColumns: number = this.state.showColumns;
        showColumns ^= item;
        localStorage.setItem('showColumns', String(showColumns));
        this.setState({ showColumns: showColumns });
    }

    componentWillMount() {
        this.update();
    }

    // }}}
    // {{{ updating
    update() {
        var parent:any = this;
        fetch(this.props.apiLinks.allDivisions, { credentials: 'include' })
          .then((response: any) => {
              if(response.url.endsWith('login')) {
                  var win = window.open(response.url, '_blank');
              }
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
         if(this.props.showBy === 'monthly') {
            fetch(this.props.apiLinks.events, { credentials: 'include' })
              .then(response => response.json())
              .then(json => { 
                  var availableDates:any = {};
                  var eventDates = json['_embedded']['events'].map((event: any) => {
                      var d = new Date(Date.parse(event.eventDate));
                      var dateAsString = this.procDate(d);
                      availableDates[dateAsString] = "";
                  });
                  this.setState({
                       eventDates: Object.keys(availableDates)
                  })
              });
         }
    }

    procDate(d:Date) {
        var mt = d.getMonth() + 1;
        var dy = d.getDate();
        var month:any= mt >= 10 ? mt : "0" + mt;
        var day:any= dy >= 10 ? dy : "0" + dy;
        return d.getFullYear() + "-" + month;
    }

    updateRejectedRow(field:string, note:string) {
        var rejected:any = this.state.rejected;
        var colRejected: any = {};
        var pid:number = this.state.participants[this.state.currentSelectedRow].participantId;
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
        this.setState({ rejected: rejected });
    }

    updateCurrentSelectedRow(index:number, actionType:string, extra:any) {
        if(actionType == 'review') {
            this.setState({
                rowSelected: true,
                currentSelectedRow: index,
                actionType: actionType
            });
        } else if(actionType == 'delete') {
            localStorage.setItem('usePreviousUrl', 'no');
            var parent = this;
            var url = this.props.apiLinks.participantDelete + extra;
            fetch(url, { credentials: 'include', method: 'DELETE' })
                    .then(response => {
                        window.location.reload();
                    })
        } else {
            this.props.history.push(this.props.apiLinks.participantEdit + extra);
        }
    }

    renderMonthSelectionControl() {
        let months = this.state.eventDates.map((month:any) => {
            return <option value={month}>{month}</option>;
        });
        return (<select onChange={this.handleMonthSelection}>{months}</select>);
    }

    handleMonthSelection(event:any) {
        this.setState({
            forMonth: event.target.value,
        });
        this.loadPageData("0", localStorage.getItem('pageSize'), localStorage.getItem('sorting'), event.target.value);
    }

    fetchData(state:any, instance:any) {
        this.setState({
            loading: true,
            reactTableInstance: instance
        });
        var pageSize:string = state.pageSize;
        var page:string = state.page;
        var sorting:string = null;
        // check if we are coming back from edit page, if yes then we need to reload
        // the page where we were last time.
        if (localStorage.getItem('usePreviousUrl') !== 'yes') {
            var sortlist:string[] = [];
            const related:any = {
                eventName: 'event.eventName',
                eventDate: 'event.eventDate',
                designationName: 'designation.name',
                organizationName: 'organization.name',
                partyName: 'party.name',
                committeeName: 'committee.name',
            }
            state.sorted.map((elm:any) => {
                var s:string = elm.id;
                if (REL_FIELDS.indexOf(elm.id) >= 0) {
                    var s:string = related[elm.id];
                }
                sortlist.push(`sort=${s},${!elm.desc ? "asc":"desc"}`);
            });
            var sorting:string = sortlist.join("&");
            // setter
            localStorage.setItem('pageSize', state.pageSize);
            localStorage.setItem('sorting', sorting);
            localStorage.setItem('page', state.page);
        } else {
            localStorage.setItem('usePreviousUrl', 'no');
            sorting = localStorage.getItem('sorting');
            pageSize = localStorage.getItem('pageSize');
            page = localStorage.getItem('page');
            instance.setState({'page': page});
        }
        this.loadPageData(page, pageSize, sorting);
    }

    loadPageData(page:string, pageSize: string, sorting:string, month?:string) {
        var url:string = null;
        if (this.props.showBy == 'monthly') {
            if (month === undefined) {
                month = this.state.forMonth
            }
            url = `${this.props.apiLinks.participantsByMonth}?month=${month}&page=${page}&size=${pageSize}&${sorting}`;
        } else {
            if (this.props.pending) { 
                url = `${this.props.apiLinks.pendingParticipants}?page=${page}&size=${pageSize}&${sorting}`;
            } else {
                url = `${ALL_PARTICIPANTS}?page=${page}&size=${pageSize}&${sorting}`;
            }
        }
        // first load participants
        fetch(url, { credentials: 'include' })
          .then(response => response.json())
          .then(json => {
            // we populate rejected dict with all participants, rejected or not
            var rejected:any = {};
            json._embedded.participants.map((pa: any) => {
                rejected[pa.participantId] = {
                    id: pa.participantId,
                    rejected: {}
                };
            });
            this.setState({
              participants: json._embedded.participants,
              pageDetails: json.page,
              pages: json.page.totalPages,
              loading: false,
              rejected: rejected
            });
        }).catch((error)=> {
            this.setState({ loading: false });
        });
        // find the rejected ones and highlight the rejected fields
        fetch(this.props.apiLinks.approvals, {credentials: 'include'})
            .then(response => response.json())
            .then(json => {
                var data = json._embedded.approvals;
                var rejected:any = this.state.rejected;
                var reviewedBy:any = [];
                data.forEach((elm:any) => {
                    // add user name who reviewed the data
                    if (reviewedBy.indexOf(elm.userName) < 0) {
                        reviewedBy.push(elm.userName);
                    }
                    if (elm.participantId in rejected) {
                        rejected[elm.participantId].rejected[elm.fieldName] = elm.note;
                    } else {
                        var r:any = {}
                        r[elm.fieldName] = elm.note;
                        rejected[elm.participantId] = {
                            id: elm.participantId,
                            rejected: r
                        }
                    }
                });
                this.setState({
                    rejected: rejected
                });
            });
    }

    updateSelectedRows(id:any, isSelected: boolean, to:string) {
        var selectedRows = this.state.selectedRows;
        this.remove(selectedRows.approve, id);
        this.remove(selectedRows.reject, id);
        if(isSelected) {
            if(to == 'approve') {
                if (selectedRows.approve.indexOf(id) < 0) {
                    selectedRows.approve.push(id);
                }
            } else {
                if (selectedRows.reject.indexOf(id) < 0) {
                    selectedRows.reject.push(id);
                }
            }
        }
        this.setState({selectedRows: selectedRows});
    }

    /// }}}
    // {{{ states
    onMarkAsApprovedClick(participantId:number) {
        let rejected:any = this.state.rejected;
        rejected[participantId].rejected = {};
        this.setState(rejected);
    }

    toggleIsOpen() {
        this.setState({
            rowSelected: !this.state.rowSelected,
        });
    }

    // }}}
    // {{{ others
    remove(list:any, item:any) {
        const index = list.indexOf(item);
        if (index !== -1) {
            list.splice(index, 1);
        }
        return list;
    }

    handleApprovalStatusSaveButton() {
        fetch(this.props.apiLinks.updateApprovalStatus, {
            credentials: 'include',
            method: 'post',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(this.state.rejected)
        })
          .then(response => response.json())
          .then(json => {
              console.log(json);
              window.location.reload();
          });
    }

    // }}}
    // {{{ table view processing
    getHeader(headerName: string, accessor: any, view?:any, width?:number) {
        var parent:any = this;
        var d:any = {
            Header: headerName,
            accessor: accessor,
            Cell: (cellInfo:any) => {
                var vw:any = cellInfo.original[accessor];
                if (view) {
                    vw = view(cellInfo, parent.props);
                }
                return <TableColumn value={vw} fieldName={accessor}
                                    id={cellInfo.original.participantId}
                                    rejected={parent.state.rejected} />
            }
        }
        if (width) {
            d['width'] = width;
        }
        return d;
    }

    getActions(cellInfo: any) {
        var parent = this;
        const props = this.props;
        if(!props.pending) {
            return <span>{' - '}</span>
        }
        return <ButtonGroup>
                <ButtonReviewParticipant index={cellInfo.index} action="review"
                     updateCurrentSelectedRow={parent.updateCurrentSelectedRow}
                     pending={props.pending} icon="fas fa-search" />{' '}
                {props.userDetails && 
                <ButtonReviewParticipant index={cellInfo.index} action="edit" color="success"
                     updateCurrentSelectedRow={parent.updateCurrentSelectedRow}
                     pending={props.pending} icon="fas fa-edit"
                     extra={cellInfo.original.participantId} />}
                <ConfirmAction elmId={"deleteConfirm" + cellInfo.index}
                    title={<i className="fas fa-trash"></i>}
                    header="Delete Participant" body="Are you sure want to delete this entry?"
                    btnConfirm='Delete Participant'
                    index={cellInfo.index} action="delete"
                    confirmAction={parent.updateCurrentSelectedRow}
                    extra={cellInfo.original.participantId} />
           </ButtonGroup>
    }

    checkField(whichField: number) {
        return (whichField & this.state.showColumns) == whichField;
    }

    getActionColumns() {
        var parent = this;
        var cols = [];
        this.checkField(TEAM) && cols.push({ Header: 'Team', width: 60, accessor: 'roleName', Cell:(cellInfo:any) => { return cellInfo.value.replace("ROLE_TEAM_", ''); } });
        this.checkField(STAT) && cols.push({ Header: 'Status', accessor:'approvalStatus', width: 80, Cell:(props:any) => <ApprovalStatus approvalStatus={props.value} />});
        (this.checkField(ACTN) && this.props.pending) && cols.push({ Header: 'Action', className: 'action', width: 120, Cell: parent.getActions});
        this.checkField(USER) && cols.push({ Header: 'User', accessor:'userName', width: 80});
        return cols;
    }

    getEventColumns() {
        var cols = []
        this.checkField(ENAM) && cols.push(this.getHeader('Event Name', 'eventName'));
        this.checkField(EDAT) && cols.push(this.getHeader('Event Date', 'eventDate', (cellInfo:any, props:any) => <SimpleDate date={cellInfo.original.eventDate} />, 100));
        return cols;
    }

    getThanaView(cellInfo:any){
        var parent = this;
        return <ErrorBoundary><ThanaView thanas={parent.state.thanas}
                   {...cellInfo.original}
                   {...parent.props}
                   locations={parent.state.locations} />
       </ErrorBoundary>
    }

    getCityCorpView(cellInfo: any) {
        var parent = this;
        return <ErrorBoundary>
        <CityCorpView {...cellInfo.original} {...parent.props} 
            locations={parent.state.locations}
            cityCorps={parent.state.cityCorps} />
        </ErrorBoundary>
    }

    getMunicipalityView(cellInfo: any) {
        var parent = this;
        return <ErrorBoundary><MunicipalityView
                municipalities={parent.state.municipalities}
                {...cellInfo.original} {...parent.props}
                locations={parent.state.locations} />
                </ErrorBoundary>
    }

    getUnionView(cellInfo: any) {
        var parent = this;
        return <ErrorBoundary><UnionView unions={parent.state.unions}
                {...cellInfo.original} {...parent.props}
                locations={parent.state.locations} /></ErrorBoundary>
    }

    getParticipantColumns() {
        var parent = this;
        var props = parent.props;
        var cols = [];
        this.checkField(NAME) && cols.push(parent.getHeader('Name', 'name'));
        this.checkField(DESG) && cols.push(parent.getHeader('Designation','designationName'));
        this.checkField(PRTY) && cols.push(parent.getHeader('Party', 'partyName', undefined, 30));
        this.checkField(ORGN) && cols.push(parent.getHeader('Organization', 'organizationName'));
        this.checkField(COMT) && cols.push(parent.getHeader('Committee', 'committeeName', undefined, 70));
        this.checkField(DIVS) && cols.push(parent.getHeader('Division', 'divisionId', (cellInfo: any) => <DivisionView {...cellInfo.original} {...props} locations={this.state.locations} />));
        this.checkField(DIST) && cols.push(parent.getHeader('District', 'districtId', (cellInfo: any) => <DistrictView {...cellInfo.original} {...props} locations={this.state.locations} />));
        this.checkField(UPZL) && cols.push(parent.getHeader('Upazila', 'upazilaId', (cellInfo: any)   => <UpazilaView  {...cellInfo.original} {...props} locations={this.state.locations} />));
        this.checkField(THAN) && cols.push(parent.getHeader('Thana', 'thanaId', (cellInfo: any) => parent.getThanaView(cellInfo)));
        this.checkField(CICR) && cols.push(parent.getHeader('City Corporation', 'citycorporationId', (cellInfo: any) => parent.getCityCorpView(cellInfo)));
        this.checkField(MUNC) && cols.push(parent.getHeader('Municipality', 'municipalityId', (cellInfo: any) => parent.getMunicipalityView(cellInfo))),
        this.checkField(UNIN) && cols.push(parent.getHeader('Union', 'unionId', (cellInfo: any) => parent.getUnionView(cellInfo)));
        this.checkField(WARD) && cols.push(parent.getHeader('Ward', 'ward', undefined, 30));
        this.checkField(INST) && cols.push(parent.getHeader('Institute', 'institutename', undefined, 30));
        this.checkField(AGE_) && cols.push(parent.getHeader('Age', 'age', undefined, 30));
        this.checkField(GEND) && cols.push(parent.getHeader('Gender', 'gender', undefined, 70));
        this.checkField(PHON) && cols.push(parent.getHeader('Phone', 'phone'));
        this.checkField(EMAL) && cols.push(parent.getHeader('Email', 'email'));
        return cols;
    }

    showSaveChangesButton(props: any) {
        if(!props.pending || !props.userDetails) {
            return false;
        }
        // check if user have the roles that allows approval
        return TEAM_ROLES.map(
            (role: string) => props.userDetails.roles.indexOf(role) > -1
        ).some((elm: boolean) => elm)
    }
    /// }}}
    // {{{ rendering
    render() {
        // failed to load table
        if(this.state.hasError) {
            return <div>Failed to load table</div>
        }
        var parent = this;
        const props = this.props;
        // prepare table and columns
        var columns = [
           { Header: 'Approval', headerClassName:'header-class', columns: parent.getActionColumns() },
           { Header: 'Event', headerClassName:'header-class', columns: parent.getEventColumns() },
           { Header: 'Party Member Details', headerClassName:'header-class', columns: parent.getParticipantColumns() },
        ];
        const {pageDetails, data, ...state} = this.state;
        return <React.Fragment>
                {parent.showSaveChangesButton(props) && <div>
                    <ButtonGroup>
                      <Button color="warning" onClick={this.handleApprovalStatusSaveButton} size="sm">
                        <i className="fas fa-save"></i>{' Update Rejected Participants'}
                      </Button>
                      <Button color="success" onClick={this.handleApprovalStatusSaveButton} size="sm">
                        <i className="fas fa-save"></i>{' Reject Marked and Approve All'}
                      </Button>
                    </ButtonGroup>
                  <hr />
                </div>}
                {parent.props.showBy === 'monthly' && parent.renderMonthSelectionControl() }
                <Row>
                    <Col sm="12" md={{size:10, offset: 1}}>
                        <ButtonGroup>
                              <Button color="secondary" size="sm" onClick={() => this.onHideColumnClick(TEAM)} active={parent.checkField(TEAM)}>Team</Button>
                              <Button color="secondary" size="sm" onClick={() => this.onHideColumnClick(STAT)} active={parent.checkField(STAT)}>Status</Button>
                              <Button color="secondary" size="sm" onClick={() => this.onHideColumnClick(ACTN)} active={parent.checkField(ACTN)}>Action</Button> 
                              <Button color="secondary" size="sm" onClick={() => this.onHideColumnClick(USER)} active={parent.checkField(USER)}>User</Button> 
                        </ButtonGroup>{' '}
                        <ButtonGroup>
                              <Button color="secondary" size="sm" onClick={() => this.onHideColumnClick(ENAM)} active={parent.checkField(ENAM)}>Event</Button>
                              <Button color="secondary" size="sm" onClick={() => this.onHideColumnClick(EDAT)} active={parent.checkField(EDAT)}>Date</Button>
                        </ButtonGroup>{' '}
                        <ButtonGroup>
                              <Button color="secondary" size="sm" onClick={() => this.onHideColumnClick(NAME)} active={parent.checkField(NAME)}>Name</Button>
                              <Button color="secondary" size="sm" onClick={() => this.onHideColumnClick(DESG)} active={parent.checkField(DESG)}>Designation</Button>
                              <Button color="secondary" size="sm" onClick={() => this.onHideColumnClick(PRTY)} active={parent.checkField(PRTY)}>Party</Button>
                              <Button color="secondary" size="sm" onClick={() => this.onHideColumnClick(ORGN)} active={parent.checkField(ORGN)}>Organization</Button>
                              <Button color="secondary" size="sm" onClick={() => this.onHideColumnClick(COMT)} active={parent.checkField(COMT)}>Committee</Button>
                        </ButtonGroup>{' '}
                        <ButtonGroup>
                              <Button color="secondary" size="sm" onClick={() => this.onHideColumnClick(DIVS)} active={parent.checkField(DIVS)}>Division</Button>
                              <Button color="secondary" size="sm" onClick={() => this.onHideColumnClick(NAME)} active={parent.checkField(NAME)}>District</Button>
                              <Button color="secondary" size="sm" onClick={() => this.onHideColumnClick(UPZL)} active={parent.checkField(UPZL)}>Upazila</Button>
                              <Button color="secondary" size="sm" onClick={() => this.onHideColumnClick(THAN)} active={parent.checkField(THAN)}>Thana</Button>
                              <Button color="secondary" size="sm" onClick={() => this.onHideColumnClick(UNIN)} active={parent.checkField(UNIN)}>Union</Button>
                        </ButtonGroup>{' '}
                        <ButtonGroup>
                              <Button color="secondary" size="sm" onClick={() => this.onHideColumnClick(WARD)} active={parent.checkField(WARD)}>Ward</Button>
                              <Button color="secondary" size="sm" onClick={() => this.onHideColumnClick(CICR)} active={parent.checkField(CICR)}>City Corporation</Button>
                              <Button color="secondary" size="sm" onClick={() => this.onHideColumnClick(MUNC)} active={parent.checkField(MUNC)}>Municipality</Button>
                              <Button color="secondary" size="sm" onClick={() => this.onHideColumnClick(INST)} active={parent.checkField(INST)}>Institute Name</Button>
                        </ButtonGroup>{' '}
                        <ButtonGroup>
                              <Button color="secondary" size="sm" onClick={() => this.onHideColumnClick(AGE_)} active={parent.checkField(AGE_)}>Age</Button>
                              <Button color="secondary" size="sm" onClick={() => this.onHideColumnClick(GEND)} active={parent.checkField(GEND)}>Gender</Button>
                              <Button color="secondary" size="sm" onClick={() => this.onHideColumnClick(PHON)} active={parent.checkField(PHON)}>Phone</Button>
                              <Button color="secondary" size="sm" onClick={() => this.onHideColumnClick(EMAL)} active={parent.checkField(EMAL)}>Email</Button>
                        </ButtonGroup>
                    </Col>
                </Row>
                <br />
                <Filter filters={this.state.filters} />
                <br />
                <ReactTable data={state.participants} className="-striped -highlight"
                  loading={state.loading} columns={columns} pages={state.pages}
                  style={{height: "600px"}}
                  defaultPageSize={state.limit} onFetchData={this.fetchData} manual
                />
                {(this.state.currentSelectedRow !== null && this.state.actionType == "review") &&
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

    // }}}
    // {{{ building data
    buildLocationTree(locations: any) {
        var updatedLocations:any = {};
        for (var ii in locations) {
            var location = locations[ii]
            var updatedLocation = {...location};
            if (location.locations !== null) {
                updatedLocation.locations = this.buildLocationTree(location.locations);
            }
            updatedLocations[location.id] = updatedLocation;
        }
        return updatedLocations;
    }

    buildCityCorporationTreeByDivisions(divisions: any) {
        var updatedCityCorpsTree:any = {};
        for (var ii in divisions) {
            var division:any = divisions[ii];
            var updatedCityCorps:any = {}
            for (var kk in division.citycorporations) {
                var cc = division.citycorporations[kk];
                updatedCityCorps[cc.id] = cc;
            }
            updatedCityCorpsTree[division.id] = {
                name: ii,
                id: division.id,
                citycorporations: updatedCityCorps
            }
        }
        return updatedCityCorpsTree;
    }

    buildMunicipalityTreeByDistricts(municipalities:any) {
        var updatedMunicipalityTree:any = {};
        for (var ii in municipalities) {
            var municipality:any = municipalities[ii];
            var districtId:number = municipality.districtId;
            var municipalityId:number = municipality.municipalityId;
            if (!(districtId in updatedMunicipalityTree)) {
                updatedMunicipalityTree[districtId] = {};
            }
            updatedMunicipalityTree[districtId][municipalityId] = municipality;
        }
        return updatedMunicipalityTree;
    }

    buildThanaTreeByDistricts(thanas:any) {
        var updatedThanaTree:any = {};
        for (var ii in thanas) {
            var thana:any = thanas[ii];
            var districtId:number = thana.districtId;
            var thanaId:number = thana.thanaId;
            if (!(districtId in updatedThanaTree)) {
                updatedThanaTree[districtId] = {};
            }
            updatedThanaTree[districtId][thanaId] = thana;
        }
        return updatedThanaTree;
    }

    buildUnionTreeByUpazila(unions:any) {
        var updatedUnionTree:any = {};
        for (var ii in unions) {
            var union:any = unions[ii];
            var currentUnion:any = {
                name: union.name,
                unionId: union.unionId,
            };
            var upazilaId:number = union.upazilaId;
            var unionId:number = union.unionId;
            if (!(upazilaId in updatedUnionTree)) {
                updatedUnionTree[upazilaId] = {};
            }
            updatedUnionTree[upazilaId][unionId] = union;
        }
        return updatedUnionTree;
    }
    // }}}
}

export default ParticipantListing;
