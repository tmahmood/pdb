import * as React from 'react';
import InputField from './InputField';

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
        this.props.update(event.target.name, status? event.target.value : '');
    }

    render() {
        return <InputField caption="Phone"
                           field="participantPhone"
                           value={this.props.value}
                           fieldType="text"
                           handleInputChange={this.handlePhoneChange}
                           valid={this.state.phoneIsValid}
                           feedback={this.state.phoneInvalidMessage}
                           hintText={<p>Enter phone number(s), use <code>,</code> (comma) to separate each number</p>}
                           />
            
    }
}

export default PhoneEntry;
