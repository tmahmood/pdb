import * as React from 'react';
import Select from 'react-select';
import {Button, FormGroup, Label, Input, Alert} from 'reactstrap';

class PartySelector extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
        this.handlePartyAffliationSelected = this.handlePartyAffliationSelected.bind(this);
        this.state = {
        }
    }

    handlePartyAffliationSelected(selectedOption:any) {
        var val = selectedOption.label;
        this.props.updateCurrentFieldWithValue('participantPartyAffliation', val);
    }

    render() {
        try {
            var optParties = Object.keys(this.props.parties).map(function(k, e) { 
                return { value:k, label:k 
            }; });
        } catch (TypeError) {
        }
        return <div>
                   <Label for="participantPartyAffliation">Party Affiliation</Label>
                   <Select name="participantPartyAffliation" clearable={false}
                           value={this.props.current.participantPartyAffliation || undefined}
                           onChange={this.handlePartyAffliationSelected} 
                           options= {optParties}>
                   </Select>
               </div>
    }

}

export default PartySelector;

