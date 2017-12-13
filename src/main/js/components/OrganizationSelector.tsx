import * as React from 'react';
import {Button, FormGroup, Label, Input, Alert} from 'reactstrap';
import {Col, Card, CardBody, CardHeader} from 'reactstrap';
import Select from 'react-select';
import {Creatable as Creatable} from 'react-select';

import PartyMemberForm from './PartyMemberForm';

class OrganizationSelector extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
        this.handlePartyAffSelection = this.handlePartyAffSelection.bind(this);
        this.handleOrganizationSaveClick = this.handleOrganizationSaveClick.bind(this);
        this.handleNewOrganizationNameChange = this.handleNewOrganizationNameChange.bind(this);
        this.handleDesignationChange = this.handleDesignationChange.bind(this);
        this.handleOrganizationChange = this.handleOrganizationChange.bind(this);
        this.state = {
            createNew: false,
            partyMember: false,
            newOrganization: null,
            selected_party: null,
            selectedPartyOrganizations: [],
            parties: this.props.parties,
            designations: this.props.designations.map(function(e: any, i: number) { return {value: e.name, label: e.name}; })
        }
    }

    handleDesignationChange(selectedOption:any) {
        var val = selectedOption.label;
        this.props.onUpdateField('participantDesignation', val);
    }

    handleNewOrganizationNameChange(event:any) {
        this.setState({
            newOrganization: event.target.value,
            error: false
        });
    }

    handleOrganizationSaveClick(event:any) {
        if (this.state.newOrganization == null) {
            this.setState({ error: true });
            return;
        }
        var parties = this.state.parties;
        parties[this.state.selected_party].organizations.push(this.state.newOrganization);
        this.setState({
            parties: parties,
            createNew: false,
            newOrganization: false
        });

    }

    handlePartyAffSelection(selectedOption:any) {
        var val = selectedOption.label;
        this.props.onUpdateField('participantPartyAffliation', val);
        var selectedPartyOrganizations = this.state.parties[val].map(function(e:any, i: number){ return {value: e, label:e}; });
        this.setState({ selectedPartyOrganizations: selectedPartyOrganizations,
                        error: false,
                        partyMember: val !== "NonParty"
                      });
    }

    handleOrganizationChange(selectedOption: any) {
        this.props.onUpdateField('participantOrganization', selectedOption.label)
    }
    
    renderOrganizationSpecifics() {
        var optParties = Object.keys(this.state.parties).map(function(k, e) { return { value:k, label:k }; });
        return (<Card>
                    <CardHeader><Label for="participantOrganization">Organization Details</Label></CardHeader>
                    <CardBody>
                        <FormGroup row>
                            <Col md={6} sm={12}>
                                <Label for="participantPartyAffliation">Party Affiliation</Label>
                                <Select name="participantPartyAffliation" clearable={false}
                                        value={this.props.current.participantPartyAffliation || undefined}
                                        onChange={this.handlePartyAffSelection} 
                                        options= {optParties}>
                                </Select>
                            </Col>
                            <Col md={6} sm={12}>
                                <FormGroup>
                                    <Label for="participantOrganization">Organization</Label>
                                    <Creatable name="participantOrganization" clearable={false}
                                            value={this.props.current.participantOrganization || undefined}
                                            onChange={this.handleOrganizationChange} options={this.state.selectedPartyOrganizations} >
                                    </Creatable>
                                </FormGroup>
                            </Col>
                            <Col md={6} sm={12}>
                                <FormGroup>
                                    <Label for="participantDesignation">Designation</Label>
                                    <Creatable name="participantDesignation" onChange={this.handleDesignationChange} 
                                            value={this.props.current.participantDesignation || ''} clearable={false}
                                            options={this.state.designations}>
                                     </Creatable>
                                </FormGroup>
                            </Col>
                            <Col md={6} sm={12}>
                                <FormGroup>
                                    {this.state.partyMember && (<PartyMemberForm onUpdateField={this.props.onUpdateField}
                                                      onUpdateInput={this.props.onUpdateInput}
                                                      current={this.props.current}
                                                      apiLinks={this.props.apiLinks} />)}
                                </FormGroup>
                            </Col>
                        </FormGroup>
                    </CardBody>
                </Card>);
    }

    render() {
        return (
            <FormGroup>
                {this.renderOrganizationSpecifics()}
            </FormGroup>
        )
    }
}

export default OrganizationSelector;
