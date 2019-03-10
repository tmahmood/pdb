import * as React from 'react';

const isValidDate = (s: any) => {
    const bits = s.split('-');
    const d = new Date(bits[0], bits[1] - 1, bits[2]);
    return d && (d.getMonth() + 1) == bits[1];
};

const DefaultFormState = () => {
    return {
        current: {
            event: localStorage.getItem('lastEvent') == null ? '' : localStorage.getItem('lastEvent'),
            participantAge: '',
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
        districtUrl: '',
        editingParticipant: false,
        hasError: false,
        nonParty: true,
        notice: {color: "secendary", message: ''},
        organizationUrl: '',
        phoneIsValid: true,
        selectedValues: {},
        showWhichInstitute: false,
        upazilaUrl: '',
        whatChanged: 'all',
        resetting: false,
        promises: ''
    };
};

const DefaultEventFormState = () => {
    return {
        current: {
            eventName: '',
            eventDate: '',
            eventEndDate: '',
            roleName: '',
            district: '',
            party: '',
            organizer: '',
            endNote: ''
        },
        hasError: false,
        notice: {color: "secondary", message: ''},
        selectedValues: {},
        whatChanged: 'all',
        promises: '',
        resetting: false,
        selectedOptions: {},
        teams: [{}],
        parties: [{}],
        districts: [{}]
    };
};


export {DefaultFormState, DefaultEventFormState}


