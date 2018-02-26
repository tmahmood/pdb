import * as React from 'react';
import BasicParticipantForm from './BasicParticipantForm'
import EventDetails from './EventDetails';
import LocationSelector from './LocationSelector';
import PartyDetails from './PartyDetails';
import {Form, Button} from 'reactstrap';
import {Navbar, Nav} from 'reactstrap';
import FormFields from './FormFields';
import TeamSelection from './TeamSelection';
import PhoneEntry from './PhoneEntry';
import PartySelector from './PartySelector';
import OrganizationSelector from './OrganizationSelector';
import DesignationSelector from './DesignationSelector';
import PartyCommittee from './PartyCommittee';
import CommitteeInstitute from './CommitteeInstitute';
import DivisionField from './DivisionField';
import DistrictField from './DistrictField';
import LocationField from './LocationField';
import UpazilaField from './UpazilaField';
import CityCorporationField from './CityCorporationField';


class NewEntryForm extends React.Component<any, any> {
    constructor(props:any) {
        super(props);
        console.log("New Entry form loaded");
        this.updateCurrentFieldWithValue = this.updateCurrentFieldWithValue.bind(this);
        this.handleNewParticipantClick = this.handleNewParticipantClick.bind(this);
        this.updateOrganizationUrl = this.updateOrganizationUrl.bind(this);
        this.updateShowWhichInstitute = this.updateShowWhichInstitute.bind(this);
        this.updateListingSource = this.updateListingSource.bind(this);
        this.state = {
            organizationUrl: null,
            nonParty: true,
            showWhichInstitute: false,
            districtUrl: null,
            upazilaUrl: null,
            current: {
                eventName: null,
                eventDate: null,
                participantName: null,
                participantDesignation: null,
                participantEmail: null,
                participantPhone: null,
                participantGender: null,
                participantAge: null,
                participantPartyId: null,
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

    updateListingSource(field:string, id:string) {
        if(field == 'divisions') {
            this.setState({
                      districtUrl: this.props.apiLinks.divisions + '/' + id + '/districts/',
                      cityCorporationUrl: this.props.apiLinks.divisions + '/' + id + '/citycorporations/'
            });
        } else if(field == 'districts') {
            this.setState({ upazilaUrl: this.props.apiLinks.districts + '/' + id + '/upazilas/' });
        }
    }

    updateShowWhichInstitute(show:boolean) {
        this.setState({ showWhichInstitute: show });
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
        if ( val === undefined) {
            c[field.target.name] = field.target.value;
        } else {
            c[field] = val;
        }
        this.setState({ current: c });
    }

    updateOrganizationUrl(url:string, nonParty: boolean) {
        this.setState({ 
            organizationUrl: url,
            nonParty: nonParty
        });
    }
    
    render() {
        var parent: any = this;
        const fields = [
            { 
                size: [4, 4, 4],
                fields: [
                    {
                        field: 'eventName', caption: "Event Name",
                        fieldType: 'text', update: this.updateCurrentFieldWithValue,
                        value: this.state.current.eventName
                    }, { 
                        field: 'eventDate', caption: "Event Date", 
                        fieldType: 'date', update: this.updateCurrentFieldWithValue,
                        value:this.state.current.eventDate
                    }, { 
                        view: <TeamSelection value={this.state.current.participantRoleName}
                                             update={this.updateCurrentFieldWithValue}
                                             source={this.props.apiLinks.teams} /> }
                    ], 
            }, { fields: 'hr' }, {
                size: [6, 6],
                fields: [{
                    field: 'participantName', caption: 'Name',
                    value: this.state.current.participantName, 
                    fieldType: "text", update: this.updateCurrentFieldWithValue
                }, {
                    field: "participantAge", caption: "Age",
                    value: this.state.current.participantAge, fieldType: "number",
                    update: this.updateCurrentFieldWithValue
                }],
            }, {
                size: [6, 6],
                fields: [{
                    field: "participantGender", caption: "Gender",
                    value: this.state.current.participantGender,
                    fieldType: "select", update: this.updateCurrentFieldWithValue,
                    options: [ { label: "Male", value: "Male" },
                               { label: "Female", value: "Female" },]
                }, {
                    view: <PartySelector source={this.props.apiLinks.parties}
                                         value={this.state.current.participantPartyId}
                                         update={this.updateCurrentFieldWithValue}
                                         updateOrganizationUrl={this.updateOrganizationUrl} />
                }],
            }, {
                size: [6, 6],
                fields: [{
                    caption: "Email", field: "participantEmail",
                    value: this.state.current.participantEmail, fieldType: "email",
                    update: this.updateCurrentFieldWithValue
                }, { 
                    view: <PhoneEntry value={this.state.current.participantPhone}
                                  update={this.updateCurrentFieldWithValue} />
                }],
            }, { fields: 'hr' }, {
                size: [6, 6],
                fields: [{
                    view: <OrganizationSelector source={this.state.organizationUrl}
                                                update={this.updateCurrentFieldWithValue}
                                                value={this.state.current.participantOrganization} />
                }, {
                    view: <DesignationSelector source={this.props.apiLinks.designations}
                                           update={this.updateCurrentFieldWithValue}
                                           value={this.state.current.participantDesignation} />
                }],
            },
            {
                size: [6, 6],
                fields: [ {
                    view: <PartyCommittee source={this.props.apiLinks.committee}
                                      showWhichInstitute={this.updateShowWhichInstitute}
                                      value={this.state.current.participantCommittee}
                                      update={this.updateCurrentFieldWithValue}
                                      visible={!this.state.nonParty} />
                }, {
                view: <CommitteeInstitute update={this.updateCurrentFieldWithValue}
                                          visible={this.state.showWhichInstitute}
                                          value={this.state.participantWhichCommittee} />
                } ],
            }, { fields: 'hr'}, { fields: 'br'}, {
                size: [6, 6],
                fields: [{
                    view: <DivisionField update={this.updateCurrentFieldWithValue}
                                         updateListing={this.updateListingSource}
                                         value={this.state.current.participantDivision}
                                         source={this.props.apiLinks.divisions} />
                }, {
                    view: <DistrictField update={this.updateCurrentFieldWithValue}
                                         updateListing={this.updateListingSource}
                                         value={this.state.current.participantDistrict}
                                         source={this.state.districtUrl}
                                     />
                }],
            }, {
                size: [6, 6],
                fields: [{
                    view: <UpazilaField update={this.updateCurrentFieldWithValue}
                                    value={this.state.current.participantUpazila}
                                    source={this.state.upazilaUrl}
                                    visible={!this.state.nonParty}
                                 />
                }, {
                    field: 'participantUnionWard', caption: "Union/Ward",
                    fieldType: 'text', update: this.updateCurrentFieldWithValue,
                    value: this.state.current.participantUnionWard,
                    visible: !this.state.nonParty,
                }]
            }, { fields: 'br' }, {
                size: [6],
                fields: [{
                    field: "whichAdministration", caption: "Administration",
                    value: this.state.current.whichAdministration,
                    fieldType: "select", update: this.updateCurrentFieldWithValue,
                    visible: !this.state.nonParty,
                    options: [ { label: "Municipality", value: "Municipality" },
                               { label: "City Corporation", value: "CityCorp" },]
                }]
            }, {
                size: [6],
                fields: [{
                    field: 'participantMunicipality', caption: "Municipality",
                    fieldType: 'text', update: this.updateCurrentFieldWithValue,
                    visible: !this.state.nonParty && this.state.current.whichAdministration == "Municipality",
                    value: this.state.current.participantMunicipality
                }]
            }, {
                size: [6],
                fields: [{
                    view: <CityCorporationField update={this.updateCurrentFieldWithValue}
                                            value={this.state.current.participantCityCorporation}
                                            source={this.state.cityCorporationUrl}
                                            visible={!this.state.nonParty && this.state.current.whichAdministration == "CityCorp"} />
                }]
            }
        ]
        return (<span>
            <Form>
                <FormFields fields={fields} />
            </Form>
            <hr />
            <Button size="lg" color="success" 
                onClick={this.handleNewParticipantClick}>
                Save Participant
            </Button>
        </span>)
    }
}

export default NewEntryForm;
