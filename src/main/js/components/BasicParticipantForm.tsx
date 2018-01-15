import * as React from 'react';
import {Col, FormGroup, Label, Input, FormFeedback } from 'reactstrap';
import {Row, Card, CardBody, CardHeader, FormText} from 'reactstrap';

class BasicParticipantForm extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
        this.onInputChange = this.onInputChange.bind(this);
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
        this.props.onUpdateInput(event);
    }

    onInputChange(event: any) {
        this.props.onUpdateField(event.target.name, event.target.value);
    }

    render() {
        return (
            <Row>
                <Col md={6} xs={12}>
                    <Card>
                        <CardHeader><h4>Basic details</h4></CardHeader>
                        <CardBody>
                            <FormGroup>
                                <Label for="participantRoleName">Team</Label>
                                <Input type="select" name="participantRoleName" id="participantRoleName" 
                                       value={this.props.current.participantRoleName || undefined}
                                       onChange={this.onInputChange}>
                                    <option>-- Select --</option>
                                    {this.props.teams === [] ? '' : this.props.teams.map(function(e:any, i:any) {
                                        return <option value={e.roleName}>{e.teamName + " - " + e.teamLeader}</option>
                                    })}
                                </Input>
                            </FormGroup>
                            <FormGroup>
                                <Label for="participantName">Name</Label>
                                <Input type="text" name="participantName" id="participantName"
                                        value={this.props.current.participantName || undefined}
                                        onChange={this.onInputChange} />
                            </FormGroup>
                            <FormGroup row>
                                <Col xs={12} md={6}>
                                    <Label for="participantGender">Gender</Label>
                                    <Input type="select" name="participantGender" id="participantGender" 
                                           value={this.props.current.participantGender || undefined}
                                           onChange={this.onInputChange}>
                                        <option>-- Select --</option>
                                        <option>Male</option>
                                        <option>Female</option>
                                    </Input>
                                </Col>
                                <Col xs={12} md={6}>
                                    <Label for="participantAge">Age</Label>
                                    <Input type="number" name="participantAge"
                                           id="participantAge" min="18" value={this.props.current.participantAge || undefined}
                                           onChange={this.onInputChange} />
                                </Col>
                            </FormGroup>
                        </CardBody>
                    </Card>
                </Col>
                <Col md={6} xs={12}>
                    <Card>
                        <CardHeader><h4>Contact details</h4></CardHeader>
                        <CardBody>
                            <FormGroup row>
                                <Col xs={12} md={6}>
                                    <Label for="participantEmail">Email</Label>
                                    <Input type="email" name="participantEmail" id="participantEmail" 
                                           value={this.props.current.participantEmail || undefined}
                                           onChange={this.onInputChange} />
                                </Col>
                                <Col xs={12} md={6}>
                                    <Label for="participantPhone">Phone</Label>
                                    <Input type="text" name="participantPhone" id="participantPhone" onChange={this.handlePhoneChange}
                                            valid={this.state.phoneIsValid} value={this.props.current.participantPhone || undefined} />
                                    <FormFeedback>{this.state.phoneInvalidMessage}</FormFeedback>
                                    <FormText>Enter phone number(s), use <code>,</code> (comma) to separate each number</FormText>
                                </Col>
                            </FormGroup>
                        </CardBody>
                    </Card>
                </Col>
            </Row>
        )
    }
}

export default BasicParticipantForm;
