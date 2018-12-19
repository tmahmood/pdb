/* tslint:disable:no-bitwise */

import * as React from 'react';
import {DefaultFormState} from "./Common";
import BaseParticipantForm from "./BaseParticipantForm";


class EditParticipant extends BaseParticipantForm {

    constructor(props: any) {
        super(props);
        localStorage.setItem('usePreviousUrl', 'yes');
        this.state = DefaultFormState();
    }

    public componentDidMount() {
        const props = this.props;
        let id = props.match.params.id ? props.match.params.id : props.id;
        let promises = this.getRequiredPromises(props);
        promises.push(this.loadUserDetails(id));
        this.setState({promises});
        super.componentDidMount();
    }

    public getSaveUrl() {
        return `${this.props.apiLinks.saveParticipant}?participantId=${this.state.current.participantId}`;
    }

    loadUserDetails(id: string) {
        return fetch(this.props.apiLinks.allParticipants + id, {
            credentials: 'include',
            headers: {'Content-Type': 'application/json'},
            method: 'get',
        }).then(response => response.json())
            .then(json => {
                const nonParty: boolean = json.partyName === "NonParty";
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
                        event: json.eventId
                    },
                    editingParticipant: true,
                    nonParty,
                    phoneIsValid: true,
                    updatePending: true,
                    whatToShow,
                });
            });
    }

    public isNonParty() {
        // if we are editing and have not made changes to form
        if ((this.props.match.params.id || this.props.id) &&
            !('participantPartyId' in this.state.selectedValues)) {
            return this.state.nonParty;
        }
        // have we made any changes
        if (!('participantPartyId' in this.state.selectedValues)) {
            return true;
        }
        // finally check if actually non party or not
        return this.state.selectedValues.participantPartyId.label === 'NonParty';
    }
}

export default EditParticipant;
