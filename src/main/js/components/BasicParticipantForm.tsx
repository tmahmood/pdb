import * as React from 'react';
import {Col, FormGroup, Label, Input, FormFeedback } from 'reactstrap';
import {Row, Card, CardBody, CardHeader, FormText} from 'reactstrap';
import PhoneEntry from './PhoneEntry';
import TeamSelection from './TeamSelection';
import InputField from './InputField';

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
                        <CardHeader>Basic details</CardHeader>
                        <CardBody>
                            <FormGroup>
                                <InputField caption="Name" 
                                            field="participantName"
                                            value={this.props.current.participantName || null}
                                            fieldType="text"
                                            handleInputChange={this.onInputChange} />
                            </FormGroup>
                            <FormGroup row>
                                <Col xs={12} md={6}>
                                    <InputField caption="Gender" 
                                                field="participantGender"
                                                value={this.props.current.participantGender || null}
                                                fieldType="select"
                                                handleInputChange={this.onInputChange}
                                                options={[
                                                            { label: "Male", value: "Male" },
                                                            { label: "Female", value: "Female" },
                                                ]} />
                                </Col>
                                <Col xs={12} md={6}>
                                    <InputField caption="Age" 
                                                field="participantAge"
                                                value={this.props.current.participantAge || null}
                                                fieldType="number"
                                                handleInputChange={this.onInputChange} />
                                </Col>
                            </FormGroup>
                        </CardBody>
                    </Card>
                </Col>
                <Col md={6} xs={12}>
                    <Card>
                        <CardHeader>Contact details</CardHeader>
                        <CardBody>
                            <FormGroup row>
                                <Col xs={12} md={6}>
                                    <InputField caption="Email" 
                                                field="participantEmail"
                                                value={this.props.current.participantEmail || null}
                                                fieldType="email"
                                                handleInputChange={this.onInputChange} />
                                </Col>
                                <Col xs={12} md={6}>
                                    <PhoneEntry value={this.props.current.participantPhone}
                                                update={this.props.updateCurrentFieldWithValue} />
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
