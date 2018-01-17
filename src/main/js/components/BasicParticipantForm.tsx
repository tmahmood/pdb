import * as React from 'react';
import {Col, FormGroup, Label, Input, FormFeedback } from 'reactstrap';
import {Row, Card, CardBody, CardHeader, FormText} from 'reactstrap';
import PhoneEntry from './PhoneEntry';
import TeamSelection from './TeamSelection';

class BasicParticipantForm extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
        this.onInputChange = this.onInputChange.bind(this);
    }

    onInputChange(event: any) {
        this.props.updateCurrentFieldWithValue(event.target.name, event.target.value);
    }

    render() {
        return (
            <Row>
                <Col md={6} xs={12}>
                    <Card>
                        <CardHeader><h4>Basic details</h4></CardHeader>
                        <CardBody>
                            <FormGroup>
                                <TeamSelection {...this.props} />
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
                                    <PhoneEntry {...this.props} />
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
