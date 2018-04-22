import * as React from 'react';
import {Form, Button, Col, Row} from 'reactstrap';
import {Alert, Navbar, Nav, Tooltip} from 'reactstrap';
import FormFields from 'reactjs_dynamic_form';

const PARTICIPANT = "/pdb/api/participants/";

////////////////////////////////////////////////////////
//      | DV | DI | UP | UN | MU | CC | TH | WR | WA |//
//      | 1  | 2  | 4  | 8  | 16 | 32 | 64 | 128| 256|//
// -----|----|----|----|----|----|----|----|----|----|//
// DVC  | 1  | 0  | 0  | 0  | 0  | 0  | 0  | 0  | 1  |//
// -----|----|----|----|----|----|----|----|----|----|//
// DIC  | 1  | 1  | 0  | 0  | 0  | 0  | 0  | 0  | 1  |//
// -----|----|----|----|----|----|----|----|----|----|//
// UZC  | 1  | 1  | 1  | 0  | 0  | 0  | 0  | 0  | 1  |//
// -----|----|----|----|----|----|----|----|----|----|//
// UNC  | 1  | 1  | 1  | 1  | 1  | 1  | 0  | 0  | 1  |//
// -----|----|----|----|----|----|----|----|----|----|//
// THC  | 1  | 1  | 0  | 0  | 1  | 1  | 0  | 0  | 1  |//
// -----|----|----|----|----|----|----|----|----|----|//
// WRC  | 1  | 1  | 1  | 0  | 1  | 1  | 0  | 1  | 1  |//
// -----|----|----|----|----|----|----|----|----|----|//
// CCC  | 1  | 1  | 0  | 0  | 0  | 1  | 1  | 1  | 1  |//
// -----|----|----|----|----|----|----|----|----|----|//
// MUC  | 1  | 1  | 0  | 0  | 1  | 0  | 1  | 1  | 1  |//
// -----|----|----|----|----|----|----|----|----|----|//
//      | DV | DI | UP | UN | MU | CC | TH | WR | WA |//
//      | 1  | 2  | 4  | 8  | 16 | 32 | 64 | 128| 256|//
////////////////////////////////////////////////////////

const SHOW_DIVISION = 1;
const SHOW_DISTRICT = 2;
const SHOW_UPAZILA = 4;
const SHOW_UNION = 8;
const SHOW_MUNICIPALITY = 16;
const SHOW_CITYCORPORATION = 32;
const SHOW_THANA = 64;
const SHOW_WARD = 128;
const SHOW_ADMINISTRATION = 256;

const COMMITTEE:any = {
    'Upazila': 263,
    'Thana': 323,
    'Union': 271,
    'Ward': 391,
    'City Corporation': 231,
    'Municipality': 215
};

class NewEntryForm extends React.Component<any, any> {

    handlePhoneChange(event: any) {
        var phones = event.target.value.split(',');
        var status = true;
        var msg = "";
        for (var ii in phones) {
            var phone = phones[ii].trim();
            if (phone.length !== 11 || isNaN(1 * phone)) {
                status = false;
                msg = "Invalid phone number: " + phone;
                msg += phone.length !== 11 ? ", should have 11 digits": ", only numbers are allowed";
                break;
            }
        }
        var c = this.state.current;
        c.participantPhone =  status ? event.target.value : '';
        var s = this.state.selectedValues;
        s['participantPhone'] = c.participantPhone;
        this.setState({ current: c,
                        whatChanged: 'participantPhone',
                        selectedValues: s,
                        hasError: !status,
                        message: msg  
                    });
    }


    componentDidMount() {
        var parent:any = this;
        if(this.props.match.params.id) {
            var url:string = PARTICIPANT + this.props.match.params.id;
            fetch(url, { credentials: 'include',
                method: 'get',
                headers: { 'Content-Type': 'application/json' }
            }).then(response => response.json())
              .then(json => {
                  var d = new Date(Date.parse(json.eventDate));
                  var nonParty:boolean = json.partyName == "NonParty";
                  if (!nonParty) {
                      var whichAdministration: string = json.citycorporationId == 0 ?
                                                        "Municipality" : "CityCorp";
                  }
                  var whatToShow = this.whichFieldsToDisplay(json.committeeName);
                  parent.setState({
                      editingParticipant: true,
                      updatePending: true,
                      whatToShow: whatToShow,
                      nonParty: nonParty,
                      phoneIsValid: true,
                      current: {
                        participantName: json.name,
                        participantEmail: json.email,
                        participantPhone: json.phone,
                        participantGender: json.gender,
                        participantAge: json.age,
                        participantDistrict: json.districtId,
                        participantDivision: json.divisionId,
                        participantUpazila: json.upazilaId,
                        participantCityCorporation: json.citycorporationId,
                        participantUnionWard: json.unionWard,
                        participantUserName: json.userName,
                        participantRoleName: json.roleName,
                        participantApprovalStatus: json.approvalStatus,
                        participantDeleted: json.deleted,
                        eventName: json.eventName,
                        eventDate: d,
                        participantId: json.participantId,
                        participantDesignation: json.designationName,
                        participantPartyId: json.partyId,
                        participantOrganization: json.organizationName,
                        participantCommittee: json.committeeName,
                        participantMunicipality: json.municipalityId,
                        participantUnion: json.unionId,
                        whichAdministration: whichAdministration,
                        participantWard: json.ward,
                      }
                  });
              });
        }
        if(!this.state.loaded) {
            this.forceUpdate();
            this.setState({
                loaded: true
            });
        }
    }

    checkForChange(fields: string[]) {
        return fields.indexOf(this.state.whatChanged) >= 0;
    }


    updateShowWhichInstitute(show:boolean) {
        this.setState({ showWhichInstitute: show });
    }

    validEntries() {
        if(this.state.requiredFields.unionRequired && this.state.current.participantUnion == null) {
            this.setState({ hasError: true, message: "Union not selected" });
            return false;
        }
        if(this.state.requiredFields.upazilaRequired && this.state.current.participantUpazila == null) {
            this.setState({ hasError: true, message: "Upazila not selected" });
            return false;
        }
        if(this.state.requiredFields.thanaRequired && this.state.current.participantThana == null) {
            this.setState({ hasError: true, message: "Thana not selected" });
            return false;
        }
        if(this.state.requiredFields.municipalityRequired && this.state.current.participantMunicipality == null) {
            this.setState({ hasError: true, message: "Municipality not selected" });
            return false;
        }
        if(this.state.requiredFields.cityCorporationRequired && this.state.current.participantCityCorporation == null) {
            this.setState({ hasError: true,  message: "City Corporation not selected" });
            return false;
        }
        if(this.state.requiredFields.wardRequired && this.state.current.participantWard == null) {
            this.setState({ hasError: true,  message: "Ward is required" });
            return false;
        }
        return true;
    }

    handleNewParticipantClick() {
        if(!this.validEntries()) {
            return;
        }
        fetch(this.props.apiLinks.saveParticipant, {
            credentials: 'include',
            method: 'post',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(this.state.current)
        })
        .then(response => response.json())
        .then(json => {
            this.setState(this.setDefaultState());
            this.forceUpdate();
        });
    }

    whichFieldsToDisplay(currentCommittee:string) {
        if (currentCommittee in COMMITTEE) {
            return COMMITTEE[currentCommittee];
        }
        return SHOW_DIVISION | SHOW_DISTRICT;
    }

    updateCurrentFieldWithValue(field:any, _val:any, opt:any, original:any) {
        var val = _val;
        var c = this.state.current;
        var s = this.state.selectedValues;
        // check if val is undefined, if it is we will consider it a 
        // event object and extract the field name and value from it
        if (val === undefined) {
            c[field.target.name] = field.target.value;
            val = field.target.value;
            var whatChanged = field.target.name;
        } else {
            c[field] = val;
            var whatChanged = field;
        }
        s[whatChanged] = opt;
        if(whatChanged == 'participantCommittee') {
            this.setState({
                whatToShow: this.whichFieldsToDisplay(val),
                requiredFields: {
                    unionRequired: val == 'Union',
                    upazilaRequired: val == 'Upazila',
                    thanaRequired: val == 'Thana' || val == 'City Corporation',
                    cityCorporationRequired: val == 'City Corporation',
                    municipalityRequired: val == 'Municipality'
                }
            });
            if(val == 'Municipality') {
                c.whichAdministration = 'Municipality';
            } else if (val == 'City Corporation') {
                c.whichAdministration = 'CityCorp';
            } else {
                c.whichAdministration = '';
            }
        }
        this.setState({ current: c, whatChanged: whatChanged, selectedValues: s });
    }

    updateOrganizationUrl(url:string, nonParty: boolean) {
        this.setState({ 
            organizationUrl: url,
            nonParty: nonParty
        });
    }
    
    render() {
        var parent: any = this;
        const props = this.props;
        const current = this.state.current;
        var fields = {
            name: "NewParticipantForm",
            defaults: {
                headers: { credentials: "include" },
                whatChanged: this.state.whatChanged,
                update: this.updateCurrentFieldWithValue, 
                listing: (json:any) => {
                    var ky = Object.keys(json._embedded)[0];
                    return json._embedded[ky];
                },
            }, 
            layout: [{ 
                size: [4, 4, 4],
                fields: [
                    {
                        field: 'eventName', caption: "Event Name *",
                        fieldType: 'text', value: this.state.current.eventName
                    }, { 
                        field: 'eventDate', caption: "Event Date *", 
                        fieldType: 'date', value:this.state.current.eventDate
                    }, { 
                        field: 'participantRoleName', caption: 'Team *',
                        fieldType: 'select', value: this.state.current.participantRoleName,
                        source: props.apiLinks.teams,
                        optionFunc: (team:any) => {
                            return {
                                label: team.teamName + '-' + team.teamLeader,
                                value: team.roleName
                            }
                        }, changeCondition: () => { return [null, 'all'].indexOf(parent.state.whatChanged) >= 0; }
                    }
                ], 
            }, { fields: 'hr' }, {
                size: [6, 6],
                fields: [{
                    field: 'participantName', caption: 'Name *', fieldType: "text",
                    value: this.state.current.participantName, 
                }, {
                    field: "participantAge", caption: "Age *",
                    value: this.state.current.participantAge, fieldType: "number"
                }],
            }, {
                size: [6, 6],
                fields: [{
                    field: "participantGender", caption: "Gender *",
                    value: this.state.current.participantGender, fieldType: "select",
                    options: [ { label: "Male", value: "Male" },
                               { label: "Female", value: "Female" },]
                }, {
                    field: 'participantPartyId', caption: "Party *",
                    value: this.state.current.participantPartyId, fieldType: "select",
                    source: props.apiLinks.parties,
                    optionFunc: (party:any) => { return { label: party.name, value: party.partyId, } }, 
                    changeCondition: () => { return ['all', null].indexOf(parent.state.whatChanged) >= 0; }
                }],
            }, {
                size: [6, 6],
                fields: [{
                    caption: "Email", field: "participantEmail",
                    value: this.state.current.participantEmail, fieldType: "email"
                }, { 
                    field: 'participantPhone', caption: "Phone *",
                    value: this.state.current.participantPhone, fieldType: "text",
                    update: this.handlePhoneChange
                }],
            }, { fields: 'hr' }, {
                size: [6, 6],
                fields: [{
                    field: 'participantOrganization', caption: 'Organization *',
                    value: this.state.current.participantOrganization, fieldType: 'create',
                    source: () => { 
                        if(parent.state.current.participantPartyId === null) {
                            return null;
                        }
                        return props.apiLinks.organizationUrl.replace('__party_id__',
                                                         parent.state.current
                                                         .participantPartyId); },
                    optionFunc: (org:any) => { return { label: org.name, value: org.name } },
                    changeCondition: () => { return ['all', "participantPartyId"].indexOf(parent.state.whatChanged) >= 0; }
                }, {
                    field: 'participantDesignation', caption: 'Designation *',
                    value: this.state.current.participantDesignation, fieldType: 'create',
                    source: props.apiLinks.designations,
                    optionFunc: (desig:any) => {
                        return {
                            label: desig.name,
                            value: desig.name
                        }
                    }, changeCondition: () => { return ['all', "participantPartyId", "participantOrganization"]
                                        .indexOf(parent.state.whatChanged) >= 0; }
                }],
            }, {
                size: [6, 6],
                fields: [ {
                    field: 'participantCommittee', caption: 'Party Committee *',
                    value: this.state.current.participantCommittee, fieldType: 'create',
                    visible: !this.isNonParty(), source: props.apiLinks.committee,
                    optionFunc: (committee:any) => {
                        return {
                            label: committee.name,
                            value: committee.name,
                            extra: committee.extraDetails
                        }
                    }, changeCondition: () => { return ['all', "participantPartyId", "participantOrganization"].indexOf(parent.state.whatChanged) >= 0; }
                }, {
                    field: 'participantWhichCommittee', caption: 'Committee Institute',
                    value: this.state.current.participantWhichCommittee, fieldType: 'text',
                    visible: this.needExtraInformation()
                } ],
            }, { fields: 'hr'}, { fields: 'br'}, {
                size: [4, 4, 4],
                fields: [{
                    field: 'participantDivision', 
                    caption: 'Division *',
                    source: props.apiLinks.divisions, fieldType: 'select', 
                    value: parent.state.current.participantDivision,
                    optionFunc: (division:any) => {
                        return {
                            label: division.name,
                            value: division.divisionId
                        }
                    }, changeCondition: () => { return ['all',  null ].indexOf(parent.state.whatChanged) >= 0; }

                }, {
                    field: 'participantDistrict',
                    caption: 'District *',
                    fieldType: 'select',
                    value: parent.state.current.participantDistrict,
                    source: () => { 
                        if(parent.state.current.participantDivision === null) {
                            return null;
                        }
                        return props.apiLinks.districtUrl
                                                .replace('__division_id__',
                                                         parent.state.current
                                                         .participantDivision); },
                    optionFunc: (district:any) => {
                        return {
                            label: district.name,
                            value: district.districtId
                        }
                    }, changeCondition: () => { return ['all', "participantDivision"]
                                .indexOf(parent.state.whatChanged) >= 0; }
                }, {
                    field: 'participantUpazila', caption: 'Upazila', fieldType: 'select',
                    value: parent.state.current.participantUpazila,
                    visible: (this.state.whatToShow & SHOW_UPAZILA) == SHOW_UPAZILA,
                    required: parent.state.upazilaRequired,
                    source: () => { 
                        // if district is null, we don't need to look of upazila, so
                        // leave early
                        if(parent.state.current.participantDistrict === null) {
                            return null;
                        }
                        return props.apiLinks.upazilaUrl
                                                .replace('__district_id__',
                                                         parent.state.current
                                                         .participantDistrict); },
                    optionFunc: (upazila:any) => {
                        return {
                            label: upazila.name,
                            value: upazila.upazilaId
                        }
                    }, changeCondition: () => { return ['all', "participantDistrict"]
                                .indexOf(parent.state.whatChanged) >= 0; }

                }],
            }, {
                size: [4, 4, 4],
                fields: [{
                    field: 'participantUnion', caption: 'Union', fieldType: 'select',
                    value: parent.state.current.participantUnion, 
                    visible: (this.state.whatToShow & SHOW_UNION) == SHOW_UNION,
                    required: parent.state.requiredFields.unionRequired,
                    source: () => { 
                        // if upazila is null, we don't need to look of union
                        if(parent.state.current.participantUpazila === null) {
                            return null;
                        }
                        return props.apiLinks.unionUrl.replace('__upazila_id__',
                                                         parent.state.current
                                                         .participantUpazila); },
                    optionFunc: (union:any) => {
                        return {
                            label: union.name,
                            value: union.unionId
                        }
                    }, changeCondition: () => { return ['all', "participantUpazila"]
                                .indexOf(parent.state.whatChanged) >= 0; }
                }, {
                    field: 'participantThana', caption: 'Thana', fieldType: 'text',
                    value: parent.state.current.participantThana, 
                    visible: (this.state.whatToShow & SHOW_THANA) == SHOW_THANA,
                    required: parent.state.requiredFields.thanaRequired,
                }, {
                    field: 'participantWard', caption: 'Ward', fieldType: 'text',
                    value: parent.state.current.participantWard,
                    visible: (this.state.whatToShow & SHOW_WARD) == SHOW_WARD,
                    required: parent.state.requiredFields.wardRequired,
                }]
            }, { fields: 'br' }, {
                size: [6],
                fields: [{
                    field: "whichAdministration", caption: "Administration",
                    value: this.state.current.whichAdministration,
                    fieldType: "select",
                    visible: (this.state.whatToShow & SHOW_ADMINISTRATION) == SHOW_ADMINISTRATION,
                    options: [ { label: "Municipality", value: "Municipality" },
                               { label: "City Corporation", value: "CityCorp" },],
                    changeCondition: () => { return ['all'].indexOf(parent.state.whatChanged) >= 0; }
                }]
            }, {
                size: [6],
                fields: [{
                    field: 'participantMunicipality', caption: "Municipality", fieldType: 'select',
                    visible: (this.state.whatToShow & SHOW_MUNICIPALITY) == SHOW_MUNICIPALITY || this.state.current.whichAdministration == "Municipality",
                    required: parent.state.requiredFields.municipalityRequired,
                    value: parent.state.current.participantMunicipality, 
                    source: () => {
                        if (parent.state.current.participantDistrict === null) {
                            return null;
                        }
                        return props.apiLinks.municipalityUrl.replace('__district_id__',
                                                      parent.state.current.participantDistrict); },
                        optionFunc: (municipality:any) => {
                            return {
                                label: municipality.name,
                                value: municipality.municipalityId
                            }
                        }, changeCondition: () => { 
                            return ['all', "participantDistrict", "participantDistrict"]
                                .indexOf(parent.state.whatChanged) >= 0; }
                }]
            }, {
                size: [6],
                fields: [{
                    field: 'participantCityCorporation', caption: 'City Corporation', fieldType: 'select',
                    value: this.state.current.participantCityCorporation,
                    visible: (this.state.whatToShow & SHOW_CITYCORPORATION) == SHOW_CITYCORPORATION || this.state.current.whichAdministration == "CityCorp",
                    required: parent.state.requiredFields.cityCorporationRequired,
                    source: () => { 
                        if(parent.state.current.participantDivision === null) {
                            return null;
                        }
                        return props.apiLinks.cityCorpsUrl
                                                .replace('__division_id__',
                                                         parent.state.current
                                                         .participantDivision); 
                    },
                    optionFunc: (cityCorp:any) => {
                        return {
                            label: cityCorp.name,
                            value: cityCorp.cityCorporationId
                        }
                    }, changeCondition: () => { return ['all', "participantDivision"]
                                .indexOf(parent.state.whatChanged) >= 0; }
                }]
            }]
        };

        return <React.Fragment>
            <Alert color="warning">
                {"This is a very indev project, please report problems to Tarin. Sorry about that!"}
            </Alert>
            <Form key="ParticipantInputForm">
                <FormFields fields={fields} key="whateverItWas" />
            </Form>
            <hr />
            {this.state.hasError &&
            <Alert color="danger">
                {this.state.message}
            </Alert>}
            <Button size="lg" color="success" 
                onClick={this.handleNewParticipantClick} >
                Save Participant
            </Button>
        </React.Fragment>
    }

    isNonParty() {
        // if we are editing and have not made changes to form
        if(this.props.match.params.id &&
            !('participantPartyId' in this.state.selectedValues)) {
            return this.state.nonParty;
        }
        // have we made any changes
        if(!('participantPartyId' in this.state.selectedValues)) {
            return true;
        }
        // finally check if actually non party or not
        return this.state.selectedValues.participantPartyId.label === 'NonParty';
    }

    needExtraInformation() {
        try {
            return this.state.selectedValues.participantCommittee.extra || false;
        } catch(Exception) {
            return false;
        }
    }

    constructor(props:any) {
        super(props);
        console.log("New Entry form loaded " + props.match.params.id);
        this.updateCurrentFieldWithValue = this.updateCurrentFieldWithValue.bind(this);
        this.handleNewParticipantClick = this.handleNewParticipantClick.bind(this);
        this.updateOrganizationUrl = this.updateOrganizationUrl.bind(this);
        this.updateShowWhichInstitute = this.updateShowWhichInstitute.bind(this);
        this.handlePhoneChange = this.handlePhoneChange.bind(this);
        this.state = this.setDefaultState();
    }

    setDefaultState(){
        var state:any = {
            hasError: false,
            selectedValues: {},
            organizationUrl: null,
            nonParty: true,
            showWhichInstitute: false,
            districtUrl: null,
            upazilaUrl: null,
            whatChanged: 'all',
            editingParticipant: false,
            phoneIsValid: true,
            requiredFields: {
                unionRequired: false,
                upazilaRequired: false,
                cityCorporationRequired: false,
                municipalityRequired: false,
                thanaRequired: false,
            },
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
                participantThana: null,
                participantMunicipality: null,
                participantCityCorporation: null,
                participantUnion: null,
                participantWard: null,
                participantRoleName: null
            },
        }
        return state;
    }
}

export default NewEntryForm;
