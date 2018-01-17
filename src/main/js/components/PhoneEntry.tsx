import * as React from 'react';
import {Col, FormGroup, Label, Input, FormFeedback } from 'reactstrap';
import {Row, Card, CardBody, CardHeader, FormText} from 'reactstrap';

class PhoneEntry extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
        this.handlePhoneChange = this.handlePhoneChange.bind(this);
        this.state = { phoneIsValid: null,
                       phoneInvalidMessage: "" };
    }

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
        this.setState({ phoneIsValid: status, phoneInvalidMessage: msg });
        this.props.updateCurrentFieldWithValue(event);
    }

    render() {
        return <div>
            <Label for="participantPhone">Phone</Label>
            <Input type="text" name="participantPhone" id="participantPhone" onChange={this.handlePhoneChange}
                    valid={this.state.phoneIsValid} value={this.props.current.participantPhone || undefined} />
            <FormFeedback>{this.state.phoneInvalidMessage}</FormFeedback>
            <FormText>Enter phone number(s), use <code>,</code> (comma) to separate each number</FormText>
        </div>
    }
}

export default PhoneEntry;
