import * as React from 'react';
import Select from 'react-select';
import {Button, FormGroup, Label, Input, Alert} from 'reactstrap';
import InputField from './InputField';

class PartySelector extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
        this.handlePartyAffliationSelected = this.handlePartyAffliationSelected.bind(this);
        this.state = {
            parties: null
        }
    }

    componentDidMount() {
        fetch(this.props.source, { credentials: 'include' })
          .then(response => response.json())
          .then(json => { 
              this.setState({
                  parties: json._embedded.parties
              }); 
          });
    }
    
    handlePartyAffliationSelected(field:any, value:any, opt:any) {
        this.props.update('participantPartyId', value);
        var whichParty: any = this.state.parties.find((party:any) => party.partyId === value)
        this.props.updateOrganizationUrl(whichParty._links.organizations.href, 
                                         opt.label == 'NonParty');
    }

    render() {
        try {
            var optParties = this.state.parties.map((e:any) => { 
                return { value:e.partyId, label: e.name };
            });
        } catch (TypeError) {
        }
        return <InputField caption="Party"
                           field="participantPartyId"
                           value={this.props.value}
                           fieldType="select"
                           handleInputChange={this.handlePartyAffliationSelected}
                           options={optParties} />
    }
}

export default PartySelector;

