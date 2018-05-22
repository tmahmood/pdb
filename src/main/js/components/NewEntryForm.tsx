import * as React from 'react';
import {Form, Button, Col, Row} from 'reactstrap';
import {Alert, Navbar, Nav, Tooltip} from 'reactstrap';
import FormFields from 'reactjs_dynamic_form';
import ServerStatus from './ServerStatus'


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
//

const GENDER =  [
    { label: "Male", value: "Male" },
    { label: "Female", value: "Female" }
];

const ADMINISTRATION = [
    { label: "Municipality", value: "Municipality" },
    { label: "City Corporation", value: "CityCorp" },
];


const SHOW_DIV = 1;
const SHOW_DIS = 2;
const SHOW_UPZ = 4;
const SHOW_UNI = 8;
const SHOW_MUN = 16;
const SHOW_CCP = 32;
const SHOW_THA = 64;
const SHOW_WRD = 128;
const SHOW_ADM = 256;
const SHOW_INS = 512;

const SHOW_VALS = [
    [SHOW_DIV, 'Division'],
    [SHOW_DIS, 'District'],
    [SHOW_UPZ, 'Upazila'],
    [SHOW_UNI, 'Union'],
    [SHOW_MUN, 'Municipality'],
    [SHOW_CCP, 'City Corporation'],
    [SHOW_THA, 'Thana'],
    [SHOW_WRD, 'Ward'],
    [SHOW_ADM, 'Administration'],
    [SHOW_INS, 'Institute'],
];

const D_EV_NAME = 1;
const D_EV_DATE = 2;
const D_EV_TEAM = 4;
const D_PT_NAME = 8;
const D_PT_AGE_ = 16;
const D_PT_GEND = 32;
const D_PT_PART = 64;
const D_PT_PHON = 128;
const D_PT_ORGN = 256;
const D_PT_DESG = 512;


const DEFAULT:any =  SHOW_DIV | SHOW_DIS;
const DEF_UPZ:any =  DEFAULT | SHOW_UPZ;

// this DOES NOT detarmines if the field is required or not, it's only to determine
// which fields to be display.
const COMMITTEE:any = {
    'DEFAULT':                      DEFAULT,
    'District':                     DEFAULT,
    'Upazila':                      DEF_UPZ | SHOW_ADM | SHOW_THA | SHOW_WRD | SHOW_UNI,
    'Union':                        DEF_UPZ | SHOW_ADM | SHOW_THA | SHOW_WRD | SHOW_UNI,
    'Ward':                         DEF_UPZ | SHOW_ADM | SHOW_THA | SHOW_WRD | SHOW_UNI,
    'Thana':                        DEF_UPZ | SHOW_ADM | SHOW_THA | SHOW_WRD | SHOW_UNI,
    'City':                         DEF_UPZ | SHOW_CCP | SHOW_THA | SHOW_WRD | SHOW_UNI,
    'Municipality':                 DEF_UPZ | SHOW_MUN | SHOW_THA | SHOW_WRD | SHOW_UNI,
    'University':                   DEF_UPZ | SHOW_THA | SHOW_INS,
    'College':                      DEF_UPZ | SHOW_THA | SHOW_INS,
    'University hall committee':    DEF_UPZ | SHOW_THA | SHOW_INS,
    'College hall committee':       DEF_UPZ | SHOW_THA | SHOW_INS,
};

// const REQUIRED:any = {
//     'Upazila': [
//         [SHOW_UPZ, SHOW_ADM, SHOW_MUN,],
//         [SHOW_UPZ, SHOW_ADM, SHOW_CCP,]
//     ],
//     'Thana': [
//         [SHOW_THA, SHOW_ADM, SHOW_MUN,],
//         [SHOW_THA, SHOW_ADM, SHOW_CCP,],
//     ],
//     'Union': [
//         [SHOW_UPZ, SHOW_UNI, SHOW_ADM, SHOW_MUN,],
//         [SHOW_UPZ, SHOW_UNI, SHOW_ADM, SHOW_CCP,],
//         [SHOW_UPZ, SHOW_UNI, SHOW_ADM, SHOW_MUN, SHOW_WRD,],
//         [SHOW_UPZ, SHOW_UNI, SHOW_ADM, SHOW_CCP, SHOW_WRD,],
//     ],
//     'Ward': [
//         [SHOW_ADM, SHOW_MUN, SHOW_WRD, SHOW_UPZ,],
//         [SHOW_ADM, SHOW_CCP, SHOW_WRD, SHOW_UPZ,],
//     ],
//     'City': [
//         [SHOW_CCP, SHOW_THA],
//         [SHOW_CCP, SHOW_WRD],
//     ],
//     'Municipality': [
//         [SHOW_MUN, SHOW_THA, SHOW_WRD,]
//     ],
//     'University': [
//         [SHOW_INS]
//     ]
// };

class NewEntryForm extends React.Component<any, any> {

    isRequiredField(field: any) {
        return (this.state.requiredConditions & field) == field;
    }

    handlePhoneChange(event: any) {
        this.checkPhone(event.target.value);

    }

    checkPhone(phonesStr:string) {
        var phones = phonesStr.split(',');
        var validNumbers = true;
        var msg = "";
        for (var ii in phones) {
            var phone:any = phones[ii].trim();
            if (phone.length !== 11 || isNaN(1 * phone)) {
                validNumbers = false;
                msg = "Invalid phone number: " + phone;
                msg += phone.length !== 11 ? ", should have 11 digits": ", only numbers are allowed";
                break;
            }
        }
        var c = this.state.current;
        c.participantPhone = phonesStr;
        var s = this.state.selectedValues;
        s['participantPhone'] = c.participantPhone;
        this.setState({ current: c,
                        whatChanged: 'participantPhone',
                        selectedValues: s,
                        hasError: !validNumbers,
                        message: msg  
                    });
        return validNumbers;
    }

    procDate(d:Date) {
        var mt = d.getMonth() + 1;
        var dy = d.getDate();
        var month:any= mt >= 10 ? mt : "0" + mt;
        var day:any= dy >= 10 ? dy : "0" + dy;
        return d.getFullYear() + "-" + month + "-" + day;
    }

    componentDidMount() {
        var parent:any = this;
        fetch(this.props.apiLinks.requiredConditions, { credentials: 'include' })
            .then(response => response.json())
            .then(json => {
                var reqConds:any = json._embedded.requiredConditions;
                var rq:any = {};
                for(var ii in reqConds) {
                    var reqCond: any = reqConds[ii];
                    if (!(reqCond.keyword in rq)) {
                        rq[reqCond.keyword] = [];
                    }
                    rq[reqCond.keyword].push(reqCond.condition);
                }
                this.setState({
                    requiredConditions: rq
                });
            });
        // loading participant for editing
        if(this.props.match.params.id) {
            var url:string = PARTICIPANT + this.props.match.params.id;
            fetch(url, { credentials: 'include',
                method: 'get',
                headers: { 'Content-Type': 'application/json' }
            }).then(response => response.json())
              .then(json => {
                  // set date correctly
                  var d = new Date(Date.parse(json.eventDate));
                  var dateAsString = this.procDate(d);
                  var nonParty:boolean = json.partyName == "NonParty";
                  if (!nonParty) {
                      var whichAdministration: string = null;
                      // make sure set Administration correctly
                      if(json.committeeName in COMMITTEE) {
                          if((COMMITTEE[json.committeeName] & SHOW_ADM) == SHOW_ADM){
                              whichAdministration = json.citycorporationId == 0 ?
                                                        "Municipality" : "CityCorp";
                          }
                      }
                  }
                  var whatToShow = this.whichFieldsToDisplay(json.committeeName);
                  parent.setState({
                      editingParticipant: true,
                      updatePending: true,
                      whatToShow: whatToShow,
                      nonParty: nonParty,
                      phoneIsValid: true,
                      current: {
                        participantName: json.name || '',
                        participantEmail: json.email || '',
                        participantPhone: json.phone || '',
                        participantGender: json.gender || '',
                        participantAge: json.age || '',
                        participantDistrict: json.districtId || '',
                        participantDivision: json.divisionId || '',
                        participantUpazila: json.upazilaId || '',
                        participantCityCorporation: json.citycorporationId || '',
                        participantUnionWard: json.unionWard || '',
                        participantUserName: json.userName || '',
                        participantRoleName: json.roleName || '',
                        participantApprovalStatus: json.approvalStatus || '',
                        participantDeleted: json.deleted,
                        eventName: json.eventName || '',
                        eventDate: dateAsString || '',
                        participantId: json.participantId || '',
                        participantDesignation: json.designationName || '',
                        participantPartyId: json.partyId || '',
                        participantOrganization: json.organizationName || '',
                        participantCommittee: json.committeeName || '',
                        participantMunicipality: json.municipalityId || '',
                        participantUnion: json.unionId || '',
                        whichAdministration: whichAdministration || '',
                        participantWard: json.ward || '',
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

    validEntries() {
        const current = this.state.current;
        // cheching the basic ones
        var basicDetailsStatus = [
            { status: [null, ''].indexOf(current.participantName)           < 0,  msg: "Participant Name" },
            { status: [null, ''].indexOf(current.eventName)                 < 0,  msg: "Event Name" },
            { status: [null, ''].indexOf(current.eventDate)                 < 0,  msg: "Event Date" },
            { status: [null, ''].indexOf(current.participantRoleName)       < 0,  msg: "Team" },
            { status: [null, ''].indexOf(current.participantPhone)          < 0,  msg: "Phone" },
            { status: [null, ''].indexOf(current.participantGender)         < 0,  msg: "Gender" },
            { status: [null, ''].indexOf(current.participantOrganization)   < 0,  msg: "Organization" },
            { status: [null, ''].indexOf(current.participantDesignation)    < 0,  msg: "Designation" },
            { status: [null, ''].indexOf(current.participantDivision)       < 0,  msg: "Division" },
            { status: [null, ''].indexOf(current.participantDistrict)       < 0,  msg: "District" },
        ];
        var errors = basicDetailsStatus.filter(x => x.status === false).map(x => x.msg).join(", ");
        if(errors.length != 0) {
            this.setState({ hasError: true, message: "Missing following fields: " + errors});
            return;
        }
        if(!this.checkPhone(this.state.current.participantPhone)) {
            return false;
        }
        if (this.isNonParty()) {
            return true;
        }
        if (['District', 'District (South)', 'District (North)'].indexOf(current.participantCommittee) >= 0) {
            return true;
        }
        if  (current.participantCommittee == null) {
            this.setState({ hasError: true, message: "Participant Committee not selected" });
            return false;
        }
        var fields:number = 0;
        var party_fields_flag: any = [
            [null, undefined, 0].indexOf(current.participantUpazila          ) < 0 ? SHOW_UPZ : 0,
            [null, undefined, 0].indexOf(current.participantUnion            ) < 0 ? SHOW_UNI : 0,
            [null, undefined, 0].indexOf(current.participantCityCorporation  ) < 0 ? SHOW_CCP : 0,
            [null, undefined, 0].indexOf(current.participantMunicipality     ) < 0 ? SHOW_MUN : 0,
            [null, undefined, 0].indexOf(current.participantThana            ) < 0 ? SHOW_THA : 0,
            [null, undefined, 0, ""].indexOf(current.participantWard         ) < 0 ? SHOW_WRD : 0,
            [null, undefined, 0].indexOf(current.whichAdministration         ) < 0 ? SHOW_ADM : 0,
            [null, undefined, 0].indexOf(current.participantWhichCommittee   ) < 0 ? SHOW_INS : 0,
        ];
        // get value of filled up fields
        party_fields_flag.map((e:any) => fields = fields | e);
        // check if required fields are available in it
        if(current.participantCommittee in this.state.requiredConditions) {
            var requiredList:any = this.state.requiredConditions[current.participantCommittee];
            var missing:any = [];
            for(let ii in requiredList) {
                var num = requiredList[ii]
                if((fields & num) === num) {
                    return true;
                }
                for(let v in SHOW_VALS) {
                    var fieldBit = SHOW_VALS[v];
                    var bval:any = fieldBit[0];
                    if((num & bval) === bval) {
                        if((fields & bval) !== bval) {
                            missing.push(fieldBit[1]);
                        }
                    }
                }
            }
            let uniq = Array.from(new Set(missing));
            this.setState({
                hasError: true, 
                message: "Not all required party specific fields entered. " + uniq.join(", ")
            });
            return false;
        } else {
            return fields == DEFAULT;
        }
    }

    handleNewParticipantClick() {
        if(!this.validEntries()) {
            return;
        }
        var parent = this;
        var url = this.props.apiLinks.saveParticipant;
        if(this.state.current.participantId != null) {
            url += '?participantId=' + this.state.current.participantId
        }
        fetch(url, {
            credentials: 'include',
            method: 'post',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(this.state.current)
        })
        .then((response:any) => {
            if(response.url.endsWith('login')) {
                var win = window.open(response.url, '_blank');
                parent.setState({
                    hasError: true,
                    message: "You've been logged out, please relogin in another window and try to save again"
                });
                throw "Logged out";
            } else{
                return response.json();
            }
        })
        .then(json => {
            localStorage.setItem('lastEventName', parent.state.current.eventName);
            localStorage.setItem('lastEventDate', parent.state.current.eventDate);
            if(json.id) {
                parent.setState({
                    hasError: false,
                    message: null,
                    notice: {
                        message: "Participant Saved. Will reload page in 4 seconds",
                        color: "success"
                    }
                });
                setTimeout(() => {
                    if(parent.state.current.participantId) {
                        parent.setState(parent.setDefaultState());
                        window.location.href = parent.props.apiLinks.participantCreate;
                    } else {
                        window.location.reload();
                    }
                }, 4000)
            } else {
                localStorage.setItem('lastEnteredData', JSON.stringify(parent.state.current));
                parent.setState({
                    hasError: true,
                    message: "Failed to save"
                });
            }
        });
    }

    // display fields according to a set of rules.
    // we'll display all the fields anyway. So this will be removed
    whichFieldsToDisplay(currentCommittee:string) {
        if (currentCommittee in COMMITTEE) {
            return COMMITTEE[currentCommittee];
        }
        return SHOW_DIV | SHOW_DIS;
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
            // reset everything so it wont mess up other checks
            c.participantUnion = null;
            c.participantUpazila = null;
            c.participantWard = null;
            c.participantThana = null;
            c.whichAdministration = null;
            c.participantMunicipality = null;
            c.participantCityCorporation = null;
            c.participantWhichCommittee = null;
            this.setState({
                whatToShow: this.whichFieldsToDisplay(val),
            });
            if(val == 'Municipality') {
                c.whichAdministration = 'Municipality';
            } else if (val == 'City') {
                c.whichAdministration = 'CityCorp';
            } else {
                c.whichAdministration = null;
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
                    field: "participantAge", caption: "Age",
                    value: this.state.current.participantAge, fieldType: "number"
                }],
            }, {
                size: [6, 6],
                fields: [{
                    field: "participantGender", caption: "Gender*",
                    value: GENDER.find(x => x.value === this.state.current.participantGender), 
                    fieldType: "select",
                    options: GENDER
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
                    update: this.handlePhoneChange,
                    feedback: <small>Phone number should be <b>11</b> digits, no need to include country code.
                                    Multiple phone numbers should be separated by <code>,</code></small>
                }],
            }, { fields: 'hr' }, {
                size: [6, 6],
                fields: [{
                    field: 'participantOrganization', caption: 'Organization *',
                    value: this.state.current.participantOrganization, fieldType: 'create',
                    feedback: <small>{"If you don't find Organization, Designation, Committee in the list, type it and click 'Create Option'"}</small>,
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
                size: [6],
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
                }],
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
                    field: 'participantUpazila', caption: parent.isRequiredField(SHOW_UPZ) ? "Upazila *" : "Upazila",
                    value: parent.state.current.participantUpazila, // this value!
                    visible: (this.state.whatToShow & SHOW_UPZ) == SHOW_UPZ,
                    required: parent.state.upazilaRequired, fieldType: 'select',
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
                    field: 'participantUnion', caption: parent.isRequiredField(SHOW_UNI) ? "Union *" : "Union",
                    value: parent.state.current.participantUnion, fieldType: "select",
                    visible: (this.state.whatToShow & SHOW_UNI) == SHOW_UNI,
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
                    field: 'participantThana', caption: parent.isRequiredField(SHOW_THA) ? "Thana *" : "Thana",
                    fieldType: 'select',
                    value: parent.state.current.participantThana, 
                    visible: (this.state.whatToShow & SHOW_THA) == SHOW_THA,
                    source: () => { 
                        // if district is null, we don't need to look of thana
                        if(parent.state.current.participantDistrict === null) {
                            return null;
                        }
                        return props.apiLinks.thanaUrl.replace('__district_id__',
                                                         parent.state.current
                                                         .participantDistrict); },
                    optionFunc: (thana:any) => {
                        return {
                            label: thana.name,
                            value: thana.thanaId
                        }
                    }, changeCondition: () => { return ['all', "participantDistrict"]
                                .indexOf(parent.state.whatChanged) >= 0; }
                }, {
                    field: 'participantWard', caption: 'Ward', fieldType: 'text',
                    value: parent.state.current.participantWard,
                    visible: (this.state.whatToShow & SHOW_WRD) == SHOW_WRD,
                }]
            }, { fields: 'br' }, {
                size: [6, 6],
                fields: [{
                    field: 'participantWhichCommittee', caption: parent.isRequiredField(SHOW_INS) ? "Committee Institute *" : "Committee Institute",
                    value: this.state.current.participantWhichCommittee, fieldType: 'text',
                    visible: (this.state.whatToShow & SHOW_INS) == SHOW_INS,
                }, {
                    field: "whichAdministration", caption: "Administration",
                    value: ADMINISTRATION.find(x => x.value === this.state.current.whichAdministration), 
                    fieldType: "select",
                    visible: (this.state.whatToShow & SHOW_ADM) == SHOW_ADM,
                    options: ADMINISTRATION,
                    changeCondition: () => { return ['all'].indexOf(parent.state.whatChanged) >= 0; }
                }]
            }, {
                size: [6],
                fields: [{
                    field: 'participantMunicipality', caption: "Municipality", fieldType: 'select',
                    visible: (this.state.whatToShow & SHOW_MUN) == SHOW_MUN || this.state.current.whichAdministration == "Municipality",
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
                    visible: (this.state.whatToShow & SHOW_CCP) == SHOW_CCP || this.state.current.whichAdministration == "CityCorp",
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
            {this.state.notice.message != null &&
            <Alert color={this.state.notice.color}>
                {this.state.notice.message}
            </Alert>}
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
        if(props.match.params.id) {
            localStorage.setItem('usePreviousUrl', 'yes');
        }
        this.updateCurrentFieldWithValue = this.updateCurrentFieldWithValue.bind(this);
        this.handleNewParticipantClick = this.handleNewParticipantClick.bind(this);
        this.updateOrganizationUrl = this.updateOrganizationUrl.bind(this);
        this.handlePhoneChange = this.handlePhoneChange.bind(this);
        this.state = this.setDefaultState();
    }

    setDefaultState(){
        var state:any = {
            hasError: false,
            notice: {
                color: "secendary",
                message: null
            },
            selectedValues: {},
            organizationUrl: null,
            nonParty: true,
            showWhichInstitute: false,
            districtUrl: null,
            upazilaUrl: null,
            whatChanged: 'all',
            editingParticipant: false,
            phoneIsValid: true,
            current: {
                eventName: localStorage.getItem('lastEventName') == null ? null : localStorage.getItem('lastEventName'),
                eventDate: localStorage.getItem('lastEventDate') == null ? null : localStorage.getItem('lastEventDate'),
                participantName: '',
                participantDesignation: null,
                participantEmail: '',
                participantPhone: '',
                participantGender: '',
                participantAge: '',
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
                participantWard: '',
                participantRoleName: null
            },
        }
        return state;
    }
}

export default NewEntryForm;
