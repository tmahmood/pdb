import * as React from 'react';
import BasicParticipantForm from './BasicParticipantForm'
import EventDetails from './EventDetails';
import LocationSelector from './LocationSelector';
import PartyDetails from './PartyDetails';
import {Form, Button} from 'reactstrap';
import {Navbar, Nav} from 'reactstrap';


class NewEntryForm extends React.Component<any, any> {
    constructor(props:any) {
        super(props);
        console.log("New Entry form loaded");
        this.updateCurrentFieldWithValue = this.updateCurrentFieldWithValue.bind(this);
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
                cityCorps: this.props.cityCorps,
                parties: this.props.parties,
                designations: this.props.designations,
                teams: this.props.teams,
                userDetails: this.props.userDetails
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

    updateCurrentFieldWithValue(field:any, val:any) {
        var c = this.state.current;
        c[field] = val;
        this.setState({ current: c });
    }
    
    render() {
        return (<span>
            <Form>
                <EventDetails updateCurrentFieldWithValue={this.updateCurrentFieldWithValue}
                              current={this.state.current} 
                              apiLinks={this.props.apiLinks} 
                              {...this.state.shared} />
                <br />
                <BasicParticipantForm updateCurrentFieldWithValue={this.updateCurrentFieldWithValue}
                                      current={this.state.current}
                                      apiLinks={this.props.apiLinks}
                                      {...this.state.shared} />
                <br />
                <PartyDetails updateCurrentFieldWithValue={this.updateCurrentFieldWithValue}
                                      current={this.state.current}
                                      {...this.state.shared} 
                                      apiLinks={this.props.apiLinks} />
                <LocationSelector updateCurrentFieldWithValue={this.updateCurrentFieldWithValue}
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
