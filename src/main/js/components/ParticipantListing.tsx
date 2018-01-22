import * as React from 'react';
import {Table, Input, Label, Button, ButtonGroup} from 'reactstrap';
import {Dropdown, DropdownItem, DropdownMenu, DropdownToggle} from 'reactstrap';
import ParticipantRow from './ParticipantRow';

class ParticipantListing extends React.Component<any, any> {

    constructor(props:any) {
        super(props);
        console.log("Loading participant list");
        var self:any = this;
        this.updateSelectedRows = this.updateSelectedRows.bind(this);
        this.handleApprovalStatusSaveButton = this.handleApprovalStatusSaveButton.bind(this);
        this.state = {
            dropdownOpen: false,
            participants: [],
            currentPage: 0,
            selectedRows: {
                'approve': [],
                'reject': []
            }
        }
    }

    componentWillMount() {
        var url:any = this.props.apiLinks.allParticipants;
        if (this.props.pending) {
            url = this.props.apiLinks.pendingParticipants;
        }
        fetch(url, { credentials: 'include' })
          .then(response => response.json())
          .then(json => {
            this.setState({
              participants: json._embedded.participants,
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

    updateSelectedRows(id:any, isSelected: boolean, to:String) {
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
            body: JSON.stringify(this.state.selectedRows)
        })
          .then(response => response.json())
          .then(json => {
              console.log(json);
          });
    }

    render() {
        var parent = this;
        var fields = [
                'Event Name', 'Event Date', 'Name', 'Designation', 'Party', 'Organization', 
                'Committee', 'Division', 'District', 'City Corporation',
                'Municipality', 'Upazila/Thana', 'Union/Ward', 'Age',
                'Gender', 'Phone', 'Email', 'Approval Status', 'Entered by',
        ];
        return (
            <div>
                <h2>List of {this.props.pending ? "pending" : "all"} Participants</h2>
                {this.props.pending && <div><br />
                  <Button color="success" onClick={this.handleApprovalStatusSaveButton}>
                    <i className="fas fa-save"></i>{' Save Changes'}
                  </Button>
                </div>}
                <br />
                <Table bordered responsive className="smallTable">
                    <thead>
                        <tr>
                            {fields.map(function(e:any, i:number) {
                                return (<th key={"th_" + e}>{e}</th>);
                            })}
                            {this.props.pending && <td></td>}
                        </tr>
                    </thead>
                    <tbody>{this.state.participants.map(function(e:any, i:number) {
                        return <ParticipantRow key={"tr_" + i + e} {...e}
                                               updateSelectedRows={parent.updateSelectedRows}
                                               {...parent.props}
                                            />
                    })}</tbody>
                </Table>
            </div>
        );
    }
}

export default ParticipantListing;
