import * as React from 'react';
import {Table, Input, Label} from 'reactstrap';

class ParticipantListing extends React.Component<any, any> {

    constructor(props:any) {
        super(props);
        console.log("Loading participant list");
        this.state = {
            participants: [],
            currentPage: 0,
            fields: [
                [<Label><Input type="checkbox" name="chkSelectAll" /></Label>, function(e:any) { return <Input type="checkbox" name="chkSelect" /> }], 
                ['Event Name', function(e:any) { return e.eventName }], 
                ['Event Date', function(e:any) { 
                        var d = new Date(e.eventDate);
                        return d.toDateString();
                }], 
                ['Name', function(e:any) { return e.name }], 
                ['Designation', function(e:any) { return e.designationName }], 
                ['Party', function(e:any) { return e.partyName }], 
                ['Organization', function(e: any) { return e.organizationName }], 
                ['Committee', function(e: any) { return e.committeeName }], 
                ['Division', function(e:any, parent:any) { 
                    return parent.props.locations[e.divisionId].name;
                }], 
                ['District', function(e:any, parent:any) { 
                    return parent.props.locations[e.divisionId].locations[e.districtId].name;
                }], 
                ['City Corporation', function(e:any, parent:any) { 
                    if (e.citycorporationId === 0) {
                        return '-';
                    }
                    return parent.props.city_corps[e.divisionId].citycorporations[e.citycorporationId].name;
                 }], 
                ['Municipality', function(e: any) { return e.municipalityName || '-' }], 
                ['Upazila/Thana', function(e:any, parent:any) { 
                    return parent.props.locations[e.divisionId].locations[e.districtId].locations[e.upazilaId].name;
                 }], 
                ['Union/Ward', function(e: any) { return e.unionWard }], 
                ['Age', function(e: any) { return e.age }], 
                ['Gender', function(e: any) { return e.gender }], 
                ['Phone', function(e: any) { return e.phone }], 
                ['Email', function(e: any) { return e.email }],
                ['Approval Status', function(e: any) { 
                    if(e.approvalStatus == 1) {
                        return "New Entry";
                    } else if (e.approvalStatus == 2) {
                        return "WYC Approved";
                    } else if (e.approvalStatus == 3) {
                        return "HQ Approved";
                    } else if (e.approvalStatus == 4) {
                        return "Finalized";
                    }
                    return e.approvalStatus 
                }],
                ['Entered by', function(e: any) { return e.userName }],
            ]
        }
    }

    componentWillMount() {
        fetch(this.props.apiLinks.allParticipants, { credentials: 'include' })
          .then(response => response.json())
          .then(json => {
            this.setState({
              participants: json._embedded.participants,
            });
          });
    }

    render() {
        var parent = this;
        var fields = this.state.fields;
        var participants = this.state.participants.map(function(e:any, i:number) {
                        return <tr key={"tr_" + i + e}>{fields.map(function(k:any, ii:number) {
                            return (<td key={"td_" + ii + k[0]}>{k[1](e, parent)}</td>);
                        })}</tr>;
                    });
        return (
            <div>
                <h1>List of all Participants</h1>
                <Table bordered responsive className="smallTable">
                    <thead>
                        <tr>
                            {this.state.fields.map(function(e:any, i:number) {
                                return (<th key={"th_" + e[0]}>{e[0]}</th>);
                            })}
                        </tr>
                    </thead>
                    <tbody>{participants}</tbody>
                </Table>
            </div>
        );
    }
}

export default ParticipantListing;
