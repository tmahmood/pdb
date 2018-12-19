/* tslint:disable:no-bitwise */

import * as React from 'react';
import {DefaultFormState} from "./Common";
import BaseParticipantForm from "./BaseParticipantForm";


class NewEntryForm extends BaseParticipantForm {

    constructor(props: any) {
        super(props);
        this.state = DefaultFormState();
    }

    public componentDidMount() {
        const props = this.props;
        let promises = this.getRequiredPromises(props);
        this.setState({promises});
        super.componentDidMount();
    }

    public isNonParty() {
        // if we are editing and have not made changes to form
        // have we made any changes
        if (!('participantPartyId' in this.state.selectedValues)) {
            return true;
        }
        // finally check if actually non party or not
        return this.state.selectedValues.participantPartyId.label === 'NonParty';
    }

}

export default NewEntryForm;
