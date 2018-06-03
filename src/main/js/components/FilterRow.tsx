import * as React from 'react';
import { Input, Button } from 'reactstrap';


const FIELDS = {
    participantName: 'name',
    participantEmail: 'email',
    participantPhone: 'phone',
    participantGender: 'gender',
    participantAge: 'age',
    participantDistrict: 'districtId',
    participantDivision: 'divisionId',
    participantUpazila: 'upazilaId',
    participantCityCorporation: 'citycorporationId',
    participantUnionWard: 'unionWard',
    participantUserName: 'userName',
    participantRoleName: 'roleName',
    participantApprovalStatus: 'approvalStatus',
    eventName: 'eventName',
    eventDate: 'eventDate',
    participantId: 'participantId',
    participantDesignation: 'designationName',
    participantPartyId: 'partyId',
    participantOrganization: 'organizationName',
    participantCommittee: 'committeeName',
    participantMunicipality: 'municipalityId',
    participantUnion: 'unionId',
    participantWard: 'ward',
}

class FilterRow extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
        this.handleRemoveFilter = this.handleRemoveFilter.bind(this);
        this.state = {
        }
    }

    handleRemoveFilter(event: any) {
    }

    render() {
        return <tr>
            <td>
                <Input type="select" bsSize="sm">
                    <option key="key_filter_event_name" value="eventName">Event Name</option>
                    <option key="key_filter_event_date" value="eventDate">Event Date</option>
                    <option key="key_filter_event_user" value="user">Event User</option>
                    <option key="key_filter_event_team" value="team">Team</option>

                </Input>
            </td>
            <td>
                <Input type="text" name={this.props.filter.name} bsSize="sm"
                    value={this.props.filter.value} />
            </td>
            <td>
                <Button onClick={this.handleRemoveFilter} color="danger" size="sm">Remove</Button>
            </td>
        </tr>
    }
}
export default FilterRow;
