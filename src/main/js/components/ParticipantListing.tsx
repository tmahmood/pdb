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
        this.state = {
            dropdownOpen: false,
            participants: [],
            currentPage: 0,
            fields: [
                'Event Name', 'Event Date', 'Name', 'Designation', 'Party', 'Organization', 
                'Committee', 'Division', 'District', 'City Corporation',
                'Municipality', 'Upazila/Thana', 'Union/Ward', 'Age',
                'Gender', 'Phone', 'Email', 'Approval Status', 'Entered by',
            ],
            selectedRows: []
        }
    }

    componentWillMount() {
        if (this.props.pending) {
            fetch(this.props.apiLinks.pendingParticipants, { credentials: 'include' })
              .then(response => response.json())
              .then(json => {
                this.setState({
                  participants: json._embedded.participants,
                });
              });
        } else {
            fetch(this.props.apiLinks.allParticipants, { credentials: 'include' })
              .then(response => response.json())
              .then(json => {
                this.setState({
                  participants: json._embedded.participants,
                });
              });
        }
    }

    onApproveAllClick(event:any)  {
    }

    updateSelectedRows(id:any, isSelected: boolean) {
        var selectedRows = this.state.selectedRows;
        if(isSelected) {
            selectedRows.push(id)
        } else {
            const index = selectedRows.indexOf(id);
            if (index !== -1) {
                selectedRows.splice(index, 1);
            }
        }
        this.setState({selectedRows: selectedRows});
    }

    render() {
        var parent = this;
        var fields = this.state.fields;
        return (
            <div>
                <h1>List of all Participants</h1>
                {this.props.pending &&
                <ButtonGroup>
                  <Button color="success" title="Approve All" onClick={this.onApproveAllClick}>
                    <i className="fas fa-check-circle"></i>
                  </Button>{' '}
                  <Button title="Approve selected">
                    <i className="fas fa-tasks"></i>
                  </Button>{' '}
                  <Button color="danger" title="Reject Selected">
                    <i className="fas fa-times-circle"></i>
                  </Button>
                </ButtonGroup>}
                <br />
                <br />
                <Table bordered responsive className="smallTable">
                    <thead>
                        <tr>
                            {this.state.fields.map(function(e:any, i:number) {
                                return (<th key={"th_" + e}>{e}</th>);
                            })}
                        </tr>
                    </thead>
                    <tbody>{this.state.participants.map(function(e:any, i:number) {
                        return <ParticipantRow key={"tr_" + i + e} {...e}
                                               locations={parent.props.locations} 
                                               updateSelectedRows={parent.updateSelectedRows}
                                               cityCorps={parent.props.cityCorps}
                                            />
                    })}</tbody>
                </Table>
            </div>
        );
    }
}

export default ParticipantListing;
