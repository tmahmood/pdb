/* tslint:disable:no-bitwise */

import * as React from 'react';
import FormFields from 'reactjs_dynamic_form';
import {Alert, Button, Form} from 'reactstrap';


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

// const D_EV_NAME = 1;
// const D_EV_DATE = 2;
// const D_EV_TEAM = 4;
// const D_PT_NAME = 8;
// const D_PT_AGE_ = 16;
// const D_PT_GEND = 32;
// const D_PT_PART = 64;
// const D_PT_PHON = 128;
// const D_PT_ORGN = 256;
// const D_PT_DESG = 512;


const DEFAULT:any =  SHOW_DIV | SHOW_DIS;
const DEF_UPZ:any =  DEFAULT | SHOW_UPZ;

// this DOES NOT detarmines if the field is required or not, it's only to determine
// which fields to be display.
// const COMMITTEE:any = {
//     'City':                         DEF_UPZ | SHOW_CCP | SHOW_THA | SHOW_WRD | SHOW_UNI,
//     'College':                      DEF_UPZ | SHOW_THA | SHOW_INS,
//     'College hall committee':       DEF_UPZ | SHOW_THA | SHOW_INS,
//     'DEFAULT':                      DEFAULT,
//     'District':                     DEFAULT,
//     'Municipality':                 DEF_UPZ | SHOW_MUN | SHOW_THA | SHOW_WRD | SHOW_UNI,
//     'Thana':                        DEF_UPZ | SHOW_ADM | SHOW_THA | SHOW_WRD | SHOW_UNI,
//     'Union':                        DEF_UPZ | SHOW_ADM | SHOW_THA | SHOW_WRD | SHOW_UNI,
//     'University':                   DEF_UPZ | SHOW_THA | SHOW_INS,
//     'University hall committee':    DEF_UPZ | SHOW_THA | SHOW_INS,
//     'Upazila':                      DEF_UPZ | SHOW_ADM | SHOW_THA | SHOW_WRD | SHOW_UNI,
//     'Ward':                         DEF_UPZ | SHOW_ADM | SHOW_THA | SHOW_WRD | SHOW_UNI,
//     'Union Ward':                   DEF_UPZ | SHOW_WRD | SHOW_UNI,
// };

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

    constructor(props:any) {
        super(props);
        if(props.match.params.id) {
            localStorage.setItem('usePreviousUrl', 'yes');
        }
        this.updateCurrentFieldWithValue = this.updateCurrentFieldWithValue.bind(this);
        this.handleNewParticipantClick = this.handleNewParticipantClick.bind(this);
        this.updateOrganizationUrl = this.updateOrganizationUrl.bind(this);
        this.handlePhoneChange = this.handlePhoneChange.bind(this);
        this.state = this.setDefaultState();
    }


    public isRequiredField(field: any) {
        return (this.state.requiredConditions & field) === field;
    }

    public handlePhoneChange(event: any) {
        this.checkPhone(event.target.value);

    }

    public checkPhone(phonesStr:string) {
        const phones = phonesStr.split(',');
        let validNumbers = true;
        let msg = "";
        for (const ii of Object.keys(phones)) {
            let n:number = +ii;
            const phone:any = phones[n].trim();
            if (phone.length !== 11 || isNaN(1 * phone)) {
                validNumbers = false;
                msg = "Invalid phone number: " + phone;
                msg += phone.length !== 11 ? ", should have 11 digits": ", only numbers are allowed";
                break;
            }
        }
        const c = this.state.current;
        c.participantPhone = phonesStr;
        const s = this.state.selectedValues;
        s.participantPhone = c.participantPhone;
        this.setState({ current: c,
                        hasError: !validNumbers,
                        message: msg  ,
                        selectedValues: s,
                        whatChanged: 'participantPhone',
                    });
        return validNumbers;
    }

    public procDate(d:Date) {
        const mt = d.getMonth() + 1;
        const dy = d.getDate();
        const month:any= mt >= 10 ? mt : "0" + mt;
        const day:any= dy >= 10 ? dy : "0" + dy;
        return d.getFullYear() + "-" + month + "-" + day;
    }

    public componentDidMount() {
        const props = this.props;
        fetch(props.apiLinks.requiredConditions, { credentials: 'include' })
            .then(response => response.json())
            .then(json => {
                const reqConds:any = json._embedded.requiredConditions;
                const rq:any = {};
                for(const ii of Object.keys(reqConds)) {
                    const reqCond: any = reqConds[ii];
                    if (!(reqCond.keyword in rq)) {
                        rq[reqCond.keyword] = [];
                    }
                    rq[reqCond.keyword].push(reqCond.condition);
                }
                this.setState({
                    requiredConditions: rq
                });
            });
        fetch(props.apiLinks.visibilityConditions, { credentials: 'include' })
            .then(response => response.json())
            .then(json => {
                const reqConds:any = json._embedded.visibilityConditions;
                const rq:any = {};
                for(const ii of Object.keys(reqConds)) {
                    const reqCond: any = reqConds[ii];
                    if (!(reqCond.keyword in rq)) {
                        rq[reqCond.keyword] = [];
                    }
                    rq[reqCond.keyword].push(reqCond.condition);
                }
                this.setState({ visibilityConditions: rq });
                // loading participant for editing
                if(props.match.params.id) {
                    this.loadUserDetails();
                }
            });
        if(!this.state.loaded) {
            this.forceUpdate();
            this.setState({
                loaded: true
            });
        }
    }

    loadUserDetails() {
        const url:string = this.props.apiLinks.allParticipants + this.props.match.params.id;
        fetch(url, { credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            method: 'get',
        }).then(response => response.json())
          .then(json => {
              // set date correctly
              const d = new Date(Date.parse(json.eventDate));
              const dateAsString = this.procDate(d);
              const nonParty:boolean = json.partyName === "NonParty";
              let whichAdministration: string = '';
              if (!nonParty) {
                  if ([0, '', null].indexOf(json.citycorporationId) < 0) {
                      whichAdministration = 'CityCorp';
                  } else if ([0, '', null].indexOf(json.municipalityId) < 0) {
                      whichAdministration = 'Municipality';
                  } else {
                      whichAdministration = '';
                  }
              }
              const whatToShow = this.whichFieldsToDisplay(json.committeeName);
              this.setState({
                  current: {
                    eventDate: dateAsString || '',
                    eventName: json.eventName || '',
                    participantAge: json.age || '',
                    participantApprovalStatus: json.approvalStatus || '',
                    participantCityCorporation: json.citycorporationId || '',
                    participantCommittee: json.committeeName || '',
                    participantDeleted: json.deleted,
                    participantDesignation: json.designationName || '',
                    participantDistrict: json.districtId || '',
                    participantDivision: json.divisionId || '',
                    participantEmail: json.email || '',
                    participantGender: json.gender || '',
                    participantId: json.participantId || '',
                    participantMunicipality: json.municipalityId || '',
                    participantName: json.name || '',
                    participantOrganization: json.organizationName || '',
                    participantPartyId: json.partyId || '',
                    participantPhone: json.phone || '',
                    participantRoleName: json.roleName || '',
                    participantUnion: json.unionId || '',
                    participantUnionWard: json.unionWard || '',
                    participantThana: json.thanaId || '',
                    participantUpazila: json.upazilaId || '',
                    participantUserName: json.userName || '',
                    participantWard: json.ward || '',
                    participantWhichCommittee: json.instituteName || '',
                    whichAdministration: whichAdministration || '',
                  },
                  editingParticipant: true,
                  nonParty,
                  phoneIsValid: true,
                  updatePending: true,
                  whatToShow,
              });
          });
    }

    public checkForChange(fields: string[]) {
        return fields.indexOf(this.state.whatChanged) >= 0;
    }

    public validEntries() {
        const current = this.state.current;
        // checking the basic ones
        const basicDetailsStatus = [
            { status: [null, ''].indexOf(current.participantName)           < 0,  msg: "Participant Name" },
            { status: [null, ''].indexOf(current.eventName)                 < 0,  msg: "Event Name" },
            { status: [null, ''].indexOf(current.eventDate)                 < 0,  msg: "Event Date" },
            { status: [null, ''].indexOf(current.participantRoleName)       < 0,  msg: "Team" },
            {status: [null, ''].indexOf(current.participantAge) < 0, msg: "Age"},
            {status: current.participantAge >= 18 && current.participantAge < 80, msg: "Invalid Age"},
            { status: [null, ''].indexOf(current.participantPhone)          < 0,  msg: "Phone" },
            { status: [null, ''].indexOf(current.participantGender)         < 0,  msg: "Gender" },
            { status: [null, ''].indexOf(current.participantOrganization)   < 0,  msg: "Organization" },
            { status: [null, ''].indexOf(current.participantDesignation)    < 0,  msg: "Designation" },
            { status: [null, ''].indexOf(current.participantDivision)       < 0,  msg: "Division" },
            { status: [null, ''].indexOf(current.participantDistrict)       < 0,  msg: "District" },
        ];
        const errors = basicDetailsStatus.filter(x => x.status === false).map(x => x.msg).join(", ");
        if(errors.length !== 0) {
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
        let fields:number = 0;
        const partyFieldsFlag: any = [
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
        partyFieldsFlag.map((e:any) => fields = fields | e);
        // check if required fields are available in it
        if(current.participantCommittee in this.state.requiredConditions) {
            const requiredList:any = this.state.requiredConditions[current.participantCommittee];
            const missing:any = [];
            for(const ii of Object.keys(requiredList)) {
                const num = requiredList[ii]
                if((fields & num) === num) {
                    return true;
                }
                for(const v of Object.keys(SHOW_VALS)) {
                    let n: number = +v;
                    const fieldBit = SHOW_VALS[n];
                    const bval:any = fieldBit[0];
                    if((num & bval) === bval) {
                        if((fields & bval) !== bval) {
                            missing.push(fieldBit[1]);
                        }
                    }
                }
            }
            const uniq = Array.from(new Set(missing));
            this.setState({
                hasError: true, 
                message: "Not all required party specific fields entered. " + uniq.join(", ")
            });
            return false;
        } else {
            return fields === DEFAULT;
        }
    }

    public handleNewParticipantClick() {
        if(!this.validEntries()) {
            return;
        }
        const parent = this;
        let url = this.props.apiLinks.saveParticipant;
        if(this.state.current.participantId != null) {
            url += '?participantId=' + this.state.current.participantId
        }
        fetch(url, {
            body: JSON.stringify(this.state.current),
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            method: 'post',
        })
        .then((response:any) => {
            if(response.url.endsWith('login')) {
                parent.setState({
                    hasError: true,
                    message: "You've been logged out, please relogin in another window and try to save again"
                });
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
                        color: "success",
                        message: "Participant Saved",
                    }
                });
                this.setState({ resetting: true });
                setTimeout(() => {
                    parent.setState(parent.setDefaultState());
                    this.setState({ resetting: false });
                    this.props.history.push('/create');
                    this.forceUpdate();
                }, 2000);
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
    public whichFieldsToDisplay(currentCommittee:string) {
        if (currentCommittee in this.state.visibilityConditions) {
            return this.state.visibilityConditions[currentCommittee];
        }
        return SHOW_DIV | SHOW_DIS;
    }

    public updateCurrentFieldWithValue(field:any, fval:any, opt:any, original:any) {
        let val = fval;
        const c = this.state.current;
        const s = this.state.selectedValues;
        // check if val is undefined, if it is we will consider it a 
        // event object and extract the field name and value from it
        let whatChanged = '';
        if (val === undefined) {
            c[field.target.name] = field.target.value;
            val = field.target.value;
            whatChanged = field.target.name;
        } else {
            c[field] = val;
            whatChanged = field;
        }
        s[whatChanged] = opt;
        if(whatChanged === 'participantCommittee') {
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
            if(val === 'Municipality') {
                c.whichAdministration = 'Municipality';
            } else if (val === 'City') {
                c.whichAdministration = 'CityCorp';
            } else {
                c.whichAdministration = null;
            }
        }
        this.setState({ current: c, whatChanged, selectedValues: s });
    }

    public updateOrganizationUrl(url:string, nonParty: boolean) {
        this.setState({ 
            nonParty,
            organizationUrl: url,
        });
    }
    
    public render() {
        const parent: any = this;
        const props = this.props;
        const fields = {
            defaults: {
                headers: { credentials: "include" },
                listing: (json: any) => {
                    const ky = Object.keys(json._embedded)[0];
                    return json._embedded[ky];
                },
                update: this.updateCurrentFieldWithValue,
                whatChanged: this.state.whatChanged,
            },
            layout: [{
                fields: [
                    {
                        caption: "Event Name *", field: 'eventName',
                        fieldType: 'text', value: this.state.current.eventName
                    }, {
                        caption: "Event Date *", field: 'eventDate',
                        fieldType: 'date', value: this.state.current.eventDate
                    }, {
                        caption: 'Team *', changeCondition: () => [null, '', 'all'].indexOf(parent.state.whatChanged) >= 0,
                        field: 'participantRoleName',
                        fieldType: 'select',
                        clearable: true,
                        optionFunc: (team: any) => {
                            return {
                                label: team.teamName + '-' + team.teamLeader,
                                value: team.roleName
                            }
                        }, source: props.apiLinks.teams, value: this.state.current.participantRoleName,
                    }
                ],
                size: [4, 4, 4],
            }, { fields: 'hr' }, {
                fields: [{
                    caption: 'Name *',
                    field: 'participantName', fieldType: "text",
                    value: this.state.current.participantName,
                }, {
                    caption: "Age", field: "participantAge", fieldType: "number",
                    value: this.state.current.participantAge,
                }],
                size: [6, 6],
            }, {
                fields: [{
                    caption: "Gender *", field: "participantGender",
                    clearable: true,
                    fieldType: "select",
                    options: GENDER,
                    value: GENDER.find(x => x.value === this.state.current.participantGender),
                }, {
                    caption: "Party *", changeCondition: () => ['all', null, ''].indexOf(parent.state.whatChanged) >= 0,
                    clearable: true,
                    field: 'participantPartyId', fieldType: "select",
                    optionFunc: (party: any) => ({
                        label: party.name,
                        value: Number(party._links.self['href'].split('/').pop())
                    }),
                    source: props.apiLinks.parties,
                    value: this.state.current.participantPartyId,
                }],
                size: [6, 6],
            }, {
                fields: [{
                    caption: "Email", field: "participantEmail", fieldType: "email",
                    value: this.state.current.participantEmail,
                }, {
                    caption: "Phone *",
                    feedback: <small>Phone number should be <b>11</b> digits, no need to include country code.
                                    Multiple phone numbers should be separated by <code>,</code></small>,
                    field: 'participantPhone', fieldType: "text",
                    update: this.handlePhoneChange,
                    value: this.state.current.participantPhone,
                }],
                size: [6, 6],
            }, { fields: 'hr' }, {
                fields: [{
                    caption: 'Organization *',
                    changeCondition: () => ['all', "participantPartyId"].indexOf(parent.state.whatChanged) >= 0,
                    clearable: true,
                    field: 'participantOrganization',
                    fieldType: this.isNonParty() ? 'create' : 'select',
                    optionFunc: (org: any) => ({ label: org.name, value: org.name }),
                    source: () => {
                        if (parent.state.current.participantPartyId === null || parent.state.current.participantPartyId === '') {
                            return null;
                        }
                        return props.apiLinks.organizationUrl.replace('__party_id__',
                            parent.state.current
                                .participantPartyId);
                    },
                    value: this.state.current.participantOrganization,
                }, {
                    caption: 'Designation *',
                    changeCondition: () => {
                        return ['all', "participantPartyId", "participantOrganization"]
                            .indexOf(parent.state.whatChanged) >= 0;
                    },
                    clearable: true,
                    field: 'participantDesignation', fieldType: 'create',
                    optionFunc: (desig: any) => {
                        return {
                            label: desig.name,
                            value: desig.name
                        }
                    },
                    source: props.apiLinks.designations,
                    value: this.state.current.participantDesignation,
                }],
                size: [6, 6],
            }, {
                fields: [{
                    caption: 'Party Committee *',
                    changeCondition: () => ['all', "participantPartyId", "participantOrganization"].indexOf(parent.state.whatChanged) >= 0,
                    clearable: true,
                    field: 'participantCommittee', fieldType: 'create',
                    optionFunc: (committee: any) => {
                        return {
                            extra: committee.extraDetails,
                            label: committee.name,
                            value: committee.name,
                        }
                    }, source: props.apiLinks.committee,
                    value: this.state.current.participantCommittee,
                    visible: !this.isNonParty(),
                }],
                size: [6],
            }, { fields: 'hr' }, { fields: 'br' }, {
                fields: [{
                    caption: 'Division *',
                    changeCondition: () => ['all', null, ''].indexOf(parent.state.whatChanged) >= 0,
                    clearable: true,
                    field: 'participantDivision',
                    fieldType: 'select',
                    optionFunc: (division: any) => {
                        return {
                            label: division.name,
                            value: division.divisionId
                        }
                    },
                    source: props.apiLinks.divisions,
                    value: parent.state.current.participantDivision,
                }, {
                    caption: 'District *',
                    changeCondition: () => {
                        return ['all', "participantDivision"]
                            .indexOf(parent.state.whatChanged) >= 0;
                    },
                    clearable: true,
                    field: 'participantDistrict',
                    fieldType: 'select',
                    optionFunc: (district: any) => {
                        return {
                            label: district.name,
                            value: district.districtId
                        }
                    },
                    source: () => {
                        if (['', null].indexOf(parent.state.current.participantDivision) >= 0) {
                            return null;
                        }
                        return props.apiLinks.districtUrl
                            .replace('__division_id__',
                            parent.state.current
                                .participantDivision);
                    },
                    value: parent.state.current.participantDistrict,
                }, {
                    caption: parent.isRequiredField(SHOW_UPZ) ? "Upazila *" : "Upazila",
                    changeCondition: () => {
                        return ['all', "participantDistrict"]
                            .indexOf(parent.state.whatChanged) >= 0;
                    },
                    clearable: true,
                    field: 'participantUpazila', fieldType: 'select',
                    optionFunc: (upazila: any) => {
                        return {
                            label: upazila.name,
                            value: upazila.upazilaId
                        }
                    },
                    required: parent.state.upazilaRequired,
                    source: () => {
                        // if district is null, we don't need to look of upazila, so
                        // leave early
                        if ([null, ''].indexOf(parent.state.current.participantDistrict) >= 0) {
                            return null;
                        }
                        return props.apiLinks.upazilaUrl
                            .replace('__district_id__',
                            parent.state.current
                                .participantDistrict);
                    },
                    value: parent.state.current.participantUpazila, // this value!
                    visible: (this.state.whatToShow & SHOW_UPZ) === SHOW_UPZ,
                }],
                size: [4, 4, 4],
            }, {
                fields: [{
                    caption: parent.isRequiredField(SHOW_UNI) ? "Union *" : "Union",
                    changeCondition: () => {
                        return ['all', "participantUpazila"]
                            .indexOf(parent.state.whatChanged) >= 0;
                    },
                    clearable: true,
                    field: 'participantUnion',
                    fieldType: "select",
                    optionFunc: (union: any) => {
                        return {
                            label: union.name,
                            value: union.unionId
                        }
                    },
                    source: () => {
                        // if upazila is null, we don't need to look of union
                        if ([null, ''].indexOf(parent.state.current.participantUpazila) >= 0) {
                            return null;
                        }
                        return props.apiLinks.unionUrl.replace('__upazila_id__',
                            parent.state.current
                                .participantUpazila);
                    },
                    value: parent.state.current.participantUnion,
                    visible: (this.state.whatToShow & SHOW_UNI) === SHOW_UNI,
                }, {
                    caption: parent.isRequiredField(SHOW_THA) ? "Thana *" : "Thana",
                    changeCondition: () => {
                        return ['all', "participantDistrict"]
                            .indexOf(parent.state.whatChanged) >= 0;
                    },
                    clearable: true,
                    field: 'participantThana', fieldType: 'select',
                    optionFunc: (thana: any) => {
                        return {
                            label: thana.name,
                            value: thana.thanaId
                        }
                    },
                    source: () => {
                        // if district is null, we don't need to look of thana
                        if ([null, ''].indexOf(parent.state.current.participantDistrict) >= 0) {
                            return null;
                        }
                        return props.apiLinks.thanaUrl.replace('__district_id__',
                            parent.state.current
                                .participantDistrict);
                    },
                    value: parent.state.current.participantThana,
                    visible: (this.state.whatToShow & SHOW_THA) === SHOW_THA,
                }, {
                    caption: 'Ward', field: 'participantWard', fieldType: 'number',
                    value: parent.state.current.participantWard,
                    visible: (this.state.whatToShow & SHOW_WRD) === SHOW_WRD,
                }],
                size: [4, 4, 4],
            }, { fields: 'br' }, {
                fields: [{
                    caption: parent.isRequiredField(SHOW_INS) ? "Committee Institute *" : "Committee Institute",
                    field: 'participantWhichCommittee', fieldType: 'text',
                    value: this.state.current.participantWhichCommittee,
                    visible: (this.state.whatToShow & SHOW_INS) === SHOW_INS,
                }, {
                    caption: "Administration",
                    changeCondition: () => ['all'].indexOf(parent.state.whatChanged) >= 0,
                    clearable: true,
                    field: "whichAdministration",
                    fieldType: "select",
                    options: ADMINISTRATION,
                    value: ADMINISTRATION.find(x => x.value === this.state.current.whichAdministration),
                    visible: (this.state.whatToShow & SHOW_ADM) === SHOW_ADM,
                }],
                size: [6, 6],
            }, {
                fields: [{
                    caption: "Municipality",
                    changeCondition: () => {
                        return ['all', "participantDistrict", "participantDistrict"]
                            .indexOf(parent.state.whatChanged) >= 0;
                    },
                    clearable: true,
                    field: 'participantMunicipality', fieldType: 'select',
                    optionFunc: (municipality: any) => {
                        return {
                            label: municipality.name,
                            value: municipality.municipalityId
                        }
                    },
                    source: () => {
                        if ([null, ''].indexOf(parent.state.current.participantDistrict) >= 0) {
                            return null;
                        }
                        return props.apiLinks.municipalityUrl.replace('__district_id__',
                            parent.state.current.participantDistrict);
                    },
                    value: parent.state.current.participantMunicipality,
                    visible: (this.state.whatToShow & SHOW_MUN) === SHOW_MUN || this.state.current.whichAdministration === "Municipality",
                }],
                size: [6],
            }, {
                fields: [{
                    caption: 'City Corporation',
                    changeCondition: () => {
                        return ['all', "participantDivision"]
                            .indexOf(parent.state.whatChanged) >= 0;
                    },
                    clearable: true,
                    field: 'participantCityCorporation', fieldType: 'select',
                    optionFunc: (cityCorp: any) => {
                        return {
                            label: cityCorp.name,
                            value: cityCorp.cityCorporationId
                        }
                    },
                    source: () => {
                        if ([null, ''].indexOf(parent.state.current.participantDivision) >= 0) {
                            return null;
                        }
                        return props.apiLinks.cityCorpsUrl
                            .replace('__division_id__',
                            parent.state.current
                                .participantDivision);
                    },
                    value: this.state.current.participantCityCorporation,
                    visible: (this.state.whatToShow & SHOW_CCP) === SHOW_CCP || this.state.current.whichAdministration === "CityCorp",
                }],
                size: [6],
            }],
            name: "NewParticipantForm",
        };

        return <React.Fragment>
            {this.state.notice.message != null &&
            <Alert color={this.state.notice.color}>
                {this.state.notice.message}
            </Alert>}
            {this.state.resetting ? <Alert color="secondary">Resetting form, please wait!</Alert> :
                <React.Fragment>
                    <Form key="ParticipantInputForm">
                        <FormFields fields={fields} key="whateverItWas"/>
                    </Form>
                    <hr/>
                    {this.state.hasError &&
                    <Alert color="danger">
                        {this.state.message}
                    </Alert>}
                    <Button size="lg" color="success"
                            onClick={this.handleNewParticipantClick}>
                        Save Participant
                    </Button>
                </React.Fragment>}
        </React.Fragment>
    }

    public isNonParty() {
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

    public needExtraInformation() {
        try {
            return this.state.selectedValues.participantCommittee.extra || false;
        } catch(Exception) {
            return false;
        }
    }

    public setDefaultState(){
        const state:any = {
            current: {
                eventDate: localStorage.getItem('lastEventDate') == null ? null : localStorage.getItem('lastEventDate'),
                eventName: localStorage.getItem('lastEventName') == null ? null : localStorage.getItem('lastEventName'),
                participantAge: '',
                resetting: false,
                participantCityCorporation: '',
                participantCommittee: '',
                participantDesignation: '',
                participantDistrict: '',
                participantDivision: '',
                participantEmail: '',
                participantGender: '',
                participantMunicipality: '',
                participantName: '',
                participantOrganization: '',
                participantPartyId: '',
                participantPhone: '',
                participantRoleName: '',
                participantThana: '',
                participantUnion: '',
                participantUpazila: '',
                participantWard: '',
                participantWhichCommittee: '',
            },
            districtUrl: null,
            editingParticipant: false,
            hasError: false,
            nonParty: true,
            notice: { color: "secendary", message: null },
            organizationUrl: null,
            phoneIsValid: true,
            selectedValues: {},
            showWhichInstitute: false,
            upazilaUrl: null,
            whatChanged: 'all',
        }
        return state;
    }
}

export default NewEntryForm;
