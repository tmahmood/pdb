import * as React from 'react';
import Select from 'react-select';
import {Button, FormGroup, Label, Input, Alert} from 'reactstrap';
import LocationField from './LocationField';

class PartySelector extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }


    render() {
        return <LocationField caption="Party"
                              field="participantPartyId"
                              value={this.props.value}
                              locationType="parties"
                              idKey="name"
                              {...this.props} />
    }
}

export default PartySelector;

