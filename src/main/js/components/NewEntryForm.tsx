import * as React from 'react';
import BasicParticipantForm from './BasicParticipantForm'
import EventDetails from './EventDetails';
import LocationSelector from './LocationSelector';
import OrganizationSelector from './OrganizationSelector';
import {Form, Button} from 'reactstrap';
import {Navbar, Nav} from 'reactstrap';


class NewEntryForm extends React.Component<any, any> {
    constructor(props:any) {
        super(props);
        console.log("New Entry form loaded");
        this.onUpdateField = this.onUpdateField.bind(this);
        this.handleNewParticipantClick = this.handleNewParticipantClick.bind(this);
        this.state = {
            current: {
                eventName: null,
                eventDate: null,
                participantName: null,
                participantDesignation: null,
                participantEmail: null,
                participantPhone: null,
                participantGender: null,
                participantAge: null,
                participantPartyAffliation: null,
                participantOrganization: null,
                participantCommittee: null,
                participantWhichCommittee: null,
                participantDivision: null,
                participantDistrict: null,
                participantUpazila: null,
                participantMunicipality: null,
                participantCityCorporation: null,
                participantUnionWard: null,
                participantRoleName: null
            },
            shared: {
                locations: this.props.locations,
                city_corps: this.props.city_corps,
                parties: this.props.parties,
                designations: this.props.designations,
                teams: this.props.teams
            }
        }
    }

    handleNewParticipantClick() {
        fetch(this.props.apiLinks.saveParticipant, {
            credentials: 'include',
            method: 'post',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(this.state.current)
        })
          .then(response => response.json())
          .then(json => {
              console.log(json);
          });
    }

    onUpdateInput(event:any) {
        this.onUpdateField(event.target.name, event.target.value);
    }

    onUpdateField(field:any, val:any) {
        var c = this.state.current;
        c[field] = val;
        this.setState({ current: c });
    }
    
    render() {
        return (<span>
            <Form>
                <EventDetails onUpdateField={ this.onUpdateField }
                              onUpdateInput={this.onUpdateInput}
                              current={this.state.current} 
                              apiLinks={this.props.apiLinks} 
                              {...this.state.shared} />
                <br />
                <BasicParticipantForm onUpdateField={ this.onUpdateField }
                                      onUpdateInput={this.onUpdateInput}
                                      current={this.state.current}
                                      apiLinks={this.props.apiLinks}
                                      {...this.state.shared} />
                <br />
                <OrganizationSelector onUpdateField={this.onUpdateField}
                                      onUpdateInput={this.onUpdateInput}
                                      current={this.state.current}
                                      {...this.state.shared} 
                                      apiLinks={this.props.apiLinks} />

                <LocationSelector onUpdateField={this.onUpdateField}
                                  onUpdateInput={this.onUpdateInput}
                                  current={this.state.current}
                                  {...this.state.shared} 
                                  apiLinks={this.props.apiLinks} />
            </Form>
            <Navbar color="light">
                <Nav navbar>
                    <Button size="lg" color="success" onClick={this.handleNewParticipantClick}>Save Participant</Button>
                </Nav>
            </Navbar>
        </span>)
    }
}

export default NewEntryForm;
