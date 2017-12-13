import * as React from 'react';
import {Col, Form, FormFeedback, FormGroup, Label, Input, FormText, Button, ButtonGroup} from 'reactstrap';


class PoliticalParticipantForm extends React.Component<any, any> {

    render() {
        return (
            <div>
                <FormGroup>
                    <Label for="participantName">Name</Label>
                    <Input type="text" name="participantName" id="participantName" />
                </FormGroup>
            </div>
        );
    }
}
