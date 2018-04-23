import * as React from 'react';
import {Table, Input, Label, Button, ButtonGroup} from 'reactstrap';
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
import ButtonEditParticipant from './ButtonEditParticipant';
import ParticipantDetails from './ParticipantDetails';
import SimpleDate from './SimpleDate';
import TableColumn from './TableColumn';
import ErrorBoundary from './ErrorBoundary';


const REL_FIELDS = ['eventName', 'eventDate', 'designationName', 'organizationName', 'partyName', 'committeeName'];
const ALL_PARTICIPANTS = "/pdb/api/participants/byrole";

class ParticipantListing extends React.Component<any, any> {

    componentDidCatch(error:any, errorInfo:any) {
        this.setState({
            hasError: true,
            doneLoading: false,
            error: error,
            errorInfo: errorInfo
        });
    }

    constructor(props:any) {
        super(props);
        console.log("Loading participant list");
        var self:any = this;
        this.fetchData = this.fetchData.bind(this);
        this.handleApprovalStatusSaveButton = this.handleApprovalStatusSaveButton.bind(this);
        this.updateSelectedRows = this.updateSelectedRows.bind(this);
        this.updateCurrentSelectedRow = this.updateCurrentSelectedRow.bind(this);
        this.toggleIsOpen = this.toggleIsOpen.bind(this);
        this.updateRejectedRow = this.updateRejectedRow.bind(this);
        this.state = {
            hasError: false,
            doneLoading: false,
            rowSelected: false,
            actionType: null,
            participants: [],
            pageDetails: null,
            pages: 0,
            limit: 20,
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
            approved: []
        }
    }

    markAsApproved(participantId:number) {
        let approved:any = this.state.approved;
        approved.push(participantId);
        this.setState(approved);
    }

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

    componentWillMount() {
        this.update();
    }

    update() {
        var parent:any = this;
        fetch(this.props.apiLinks.allDivisions, { credentials: 'include' })
          .then(response => response.json())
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
    
    updateRejectedRow(field:string, note:string) {
        var rejected:any = this.state.rejected;
        var colRejected: any = {};
        var pid:number = this.state.participants[this.state.currentSelectedRow].participantId;
        if (pid in this.state.rejected) {
            colRejected = this.state.rejected[pid].rejected;
        }
        if (field in colRejected) {
            delete colRejected[field];
        } else {
            colRejected[field] = note;
        }
        rejected[pid] = {
            id: pid,
            rejected: colRejected
        }
        this.setState({ rejected: rejected });
    }

    toggleIsOpen() {
        this.setState({
            rowSelected: !this.state.rowSelected,
        });
    }

    updateCurrentSelectedRow(index:number, actionType:string, extra:any) {
        if(actionType == 'review') {
            this.setState({
                rowSelected: true,
                currentSelectedRow: index,
                actionType: actionType
            });
        } else {
            console.log(extra);
            this.props.history.push(this.props.apiLinks.participantEdit + extra);
        }
    }

    fetchData(state:any, instance:any) {
        this.setState({loading: true})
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
        if (this.props.pending) {
            var url:string = `${this.props.apiLinks.pendingParticipants}?page=${state.page}&size=${state.pageSize}&${sorting}`;
        } else {
            var url:string = `${ALL_PARTICIPANTS}?page=${state.page}&size=${state.pageSize}&${sorting}`;
        }
        fetch(url, { credentials: 'include' })
          .then(response => response.json())
          .then(json => {
            this.setState({
              participants: json._embedded.participants,
              pageDetails: json.page,
              pages: json.page.totalPages,
              loading: false
            });
        });
        fetch(this.props.apiLinks.approvals, {credentials: 'include'})
            .then(response => response.json())
            .then(json => {
                var data = json._embedded.approvals;
                var rejected:any = {};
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

    remove(list:any, item:any) {
        const index = list.indexOf(item);
        if (index !== -1) {
            list.splice(index, 1);
        }
        return list;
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
          });
    }

    getHeader(headerName: string, accessor: any, view?:any, maxWidth?:number) {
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
        if (maxWidth) {
            d['maxWidth'] = maxWidth;
        }
        return d;
    }

    render() {
        if(this.state.hasError) {
            return <div>Failed to load table</div>
        }
        var parent = this;
        const props = this.props;
        var columns = [
           { Header: 'Event', headerClassName:'header-class', columns: [
               parent.getHeader('Name', 'eventName'),
               parent.getHeader('Date', 'eventDate', (cellInfo:any, props:any) => <SimpleDate date={cellInfo.original.eventDate} />),
           ]},
           { Header: 'Party Member Details', headerClassName:'header-class', columns: [
               parent.getHeader('Name', 'name'),
               parent.getHeader('Designation','designationName'),
               parent.getHeader('Party', 'partyName', undefined, 30),
               parent.getHeader('Organization', 'organizationName'),
               parent.getHeader('Committee', 'committeeName', undefined, 70),
               parent.getHeader('Division', 'divisionId', (cellInfo: any) => <DivisionView {...cellInfo.original} {...props} locations={this.state.locations} />),
               parent.getHeader('District', 'districtId', (cellInfo: any) => <DistrictView {...cellInfo.original} {...props} locations={this.state.locations} />),
               parent.getHeader('Upazila', 'upazilaId', (cellInfo: any)   => <UpazilaView  {...cellInfo.original} {...props} locations={this.state.locations} />),
               parent.getHeader('Thana', 'thanaId', (cellInfo: any) => <ErrorBoundary><ThanaView
                                                                                       thanas={parent.state.thanas}
                                                                                       {...cellInfo.original} {...props}
                                                                                       locations={parent.state.locations} />
                                                                                     </ErrorBoundary>),
               parent.getHeader('City Corporation', 'citycorporationId', (cellInfo: any) => <ErrorBoundary><CityCorpView
                                                                                                {...cellInfo.original} {...props} 
                                                                                                locations={this.state.locations}
                                                                                                cityCorps={this.state.cityCorps} />
                                                                                            </ErrorBoundary>),
               parent.getHeader('Municipality', 'municipalityId', (cellInfo: any) => <ErrorBoundary><MunicipalityView
                                                                                       municipalities={parent.state.municipalities}
                                                                                       {...cellInfo.original} {...props}
                                                                                       locations={parent.state.locations} />
                                                                                     </ErrorBoundary>),
               parent.getHeader('Union', 'unionId', (cellInfo: any) => <ErrorBoundary><UnionView unions={parent.state.unions}
                                                                                       {...cellInfo.original} {...props}
                                                                                       locations={parent.state.locations} /></ErrorBoundary>),
               parent.getHeader('Ward', 'ward', undefined, 30),
               parent.getHeader('Age', 'age', undefined, 30),
               parent.getHeader('Gender', 'gender', undefined, 70),
               parent.getHeader('Phone', 'phone'),
               parent.getHeader('Email', 'email'),
           ]},
           { Header: 'Approval', headerClassName:'header-class', columns: [
               { Header: 'Entered by', accessor: 'userName' },
               { Header: 'Status', accessor:'approvalStatus', Cell:(props:any) => <ApprovalStatus approvalStatus={props.value} />},
               { Header: 'Action', className: 'action', Cell:(cellInfo:any) => { return <React.Fragment><ButtonReviewParticipant index={cellInfo.index} action="review"
                                                                                                 updateCurrentSelectedRow={parent.updateCurrentSelectedRow}
                                                                                                 pending={props.pending} icon="fas fa-search" />{' '}
                                                                                            {props.userDetails && props.userDetails.roles.indexOf("ROLE_DATA_ENTRY") > -1 &&
                                                                                            <ButtonReviewParticipant index={cellInfo.index} action="edit"
                                                                                                 updateCurrentSelectedRow={parent.updateCurrentSelectedRow}
                                                                                                 pending={props.pending} icon="fas fa-edit"
                                                                                                 extra={cellInfo.original.participantId} />}</React.Fragment>}}]}
        ];
        const {pageDetails, data, ...state} = this.state;
        return <React.Fragment>
                <h2>List of {this.props.pending ? "pending" : "all"} Participants</h2>
                {this.props.pending && <div><br />
                  <Button color="success" onClick={this.handleApprovalStatusSaveButton}>
                    <i className="fas fa-save"></i>{' Save Changes'}
                  </Button>
                </div>}
                <br />
                <ReactTable data={state.participants} className="-striped -highlight"
                  loading={state.loading} columns={columns} pages={state.pages}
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
                                        updateRejectedRow={this.updateRejectedRow} />}
            </React.Fragment>
    }
}

export default ParticipantListing;
