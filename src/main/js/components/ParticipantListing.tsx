import * as React from 'react';
import {Table, Input, Label, Button, ButtonGroup} from 'reactstrap';
import {Dropdown, DropdownItem, DropdownMenu, DropdownToggle} from 'reactstrap';
import ReactTable from 'react-table';
import ApprovalStatus from './ApprovalStatus';
import DivisionView from './DivisionView';
import DistrictView from './DistrictView';
import UpazilaView from './UpazilaView';
import CityCorpView from './CityCorpView';
import ButtonEditParticipant from './ButtonEditParticipant';
import ParticipantDetails from './ParticipantDetails';

class ParticipantListing extends React.Component<any, any> {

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
        this.getRejectionForSelectedRow = this.getRejectionForSelectedRow.bind(this);
        this.state = {
            rowSelected: false,
            participants: [],
            pageDetails: null,
            pages: 0,
            limit: 20,
            currentSelectedRow: null,
            selectedRows: {
                'approve': [],
                'reject': []
            },
            rejected: {}
        }
    }
    
    getRejectionForSelectedRow() {
        try {
            return this.state.rejected[this.state.currentSelectedRow].rejected;
        } catch(TypeError) {
            return {};
        }
    }

    updateRejectedRow(row:any) {
        var rejected: any = this.state.rejected;
        var pid:number = this.state.participants[this.state.currentSelectedRow].participantId;
        rejected[pid] = {
            id: pid,
            rejected: row
        }
        this.setState({ rejected: rejected });
    }

    toggleIsOpen() {
        this.setState({
            rowSelected: !this.state.rowSelected,
        });
    }

    updateCurrentSelectedRow(index:number) {
        this.setState({
            rowSelected: true,
            currentSelectedRow: index
        });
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
            if (['eventName', 'eventDate', 'designationName', 'organizationName', 'partyName', 'committeeName'].indexOf(elm.id) >= 0) {
                var s:string = related[elm.id];
            }
            sortlist.push(`sort=${s},${!elm.desc ? "asc":"desc"}`);
        });
        var sorting:string = sortlist.join("&");
        if (this.props.pending) {
            var url:string = `${this.props.apiLinks.pendingParticipants}?page=${state.page}&size=${state.pageSize}&${sorting}`;
        } else {
            var url:string = `${this.props.apiLinks.allParticipants}?page=${state.page}&size=${state.pageSize}&${sorting}`;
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
          }).catch( (error:any) => console.error("Failed to load data"));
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


    renderDate(dateStr:any) {
        var date: any = new Date(dateStr)
        return date.toDateString();
    }
    
    render() {
        var parent = this;
        var columns = [
           { Header: 'Event', headerClassName:'header-class', columns: [
               { Header: 'Name', accessor: 'eventName' },
               { Header: 'Date', accessor:'eventDate', Cell: (props:any) =>
                                                   parent.renderDate(props.value)},]
           },
           { Header: 'Party Member Details', headerClassName:'header-class', columns: [
               { Header: 'Name', accessor:'name'},
               { Header: 'Designation', accessor:'designationName' },
               { Header: 'Party', accessor:'partyName', maxWidth: 30 },
               { Header: 'Organization', accessor:'organizationName' },
               { Header: 'Committee', accessor:'committeeName', maxWidth: 70 },
               { Header: 'Division', accessor: 'divisionId', Cell: (cellInfo: any) => <DivisionView {...cellInfo.original} {...parent.props} /> },
               { Header: 'District', accessor: 'districtId', Cell: (cellInfo: any) => <DistrictView  {...cellInfo.original} {...parent.props} /> },
               { Header: 'Upazila/Thana', accessor: 'upazilaId', Cell:(cellInfo: any) => <UpazilaView {...cellInfo.original} {...parent.props} /> },
               { Header: 'City Corporation', accessor: 'citycorporationId', Cell: (cellInfo: any) => <CityCorpView {...cellInfo.original} {...parent.props} /> },
               { Header: 'Municipality', accessor:'municipality' },
               { Header: 'Union/Ward', accessor:'unionWard' },
               { Header: 'Age', accessor:'age', maxWidth: 30 },
               { Header: 'Gender', accessor:'gender', maxWidth: 70 },
               { Header: 'Phone', accessor:'phone' },
               { Header: 'Email', accessor:'email' },
           ]},
           { Header: 'Approval', headerClassName:'header-class', columns: [
               { Header: 'Entered by', accessor: 'userName' },
               { Header: 'Status', accessor:'approvalStatus', Cell:(props:any) => <ApprovalStatus approvalStatus={props.value} />},
               { Header: 'Action', className: 'action', Cell:(cellInfo:any) => <ButtonEditParticipant index={cellInfo.index} updateCurrentSelectedRow={parent.updateCurrentSelectedRow} pending={parent.props.pending} />},
           ]},
        ]
        const {pageDetails, data, ...state} = this.state;
        return (
            <div>
                <h2>List of {this.props.pending ? "pending" : "all"} Participants</h2>
                {this.props.pending && <div><br />
                  <Button color="success" onClick={this.handleApprovalStatusSaveButton}>
                    <i className="fas fa-save"></i>{' Save Changes'}
                  </Button>
                </div>}
                <br />
                <ReactTable data={state.participants} manual
                  style={{ height: "500px" }} className="-striped -highlight"
                  loading={state.loading} columns={columns} pages={state.pages}
                  defaultPageSize={state.limit} onFetchData={this.fetchData}
                />
                {this.state.currentSelectedRow !== null &&
                    <ParticipantDetails {...this.state.participants[this.state.currentSelectedRow]}
                                        rowSelected={this.state.rowSelected}
                                        toggleIsOpen={this.toggleIsOpen}
                                        rejected={this.state.rejected}
                                        {...this.props}
                                        update={this.updateRejectedRow} />}
            </div>
        );
    }
}

export default ParticipantListing;
