import * as React from 'react';
import {Button, FormGroup, Label, Input, Alert} from 'reactstrap';
import {Creatable as Creatable} from 'react-select';


class OrganizationSelector extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
        this.handleOrganizationChange = this.handleOrganizationChange.bind(this);
    }

    handleOrganizationChange(selectedOption: any) {
        this.props.updateCurrentFieldWithValue('participantOrganization', selectedOption.label)
    }

    render() {
        var selectedPartyOrganizations:any = null;
        try {
            selectedPartyOrganizations = this.props.parties[this.props.current.participantPartyAffliation].map(function(e:any, i: number){ return {value: e, label:e}; })
        } catch(TypeError){
        }
        return <div>
            <Label for="participantOrganization">Organization</Label>
            <Creatable name="participantOrganization" clearable={false}
                       value={this.props.current.participantOrganization || undefined}
                       onChange={this.handleOrganizationChange}
                       options={selectedPartyOrganizations} >
            </Creatable>
        </div>
    }
}
export default OrganizationSelector;

