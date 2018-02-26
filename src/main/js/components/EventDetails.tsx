import * as React from 'react';
import {Card, CardBody, CardHeader} from 'reactstrap';
import {Col, FormGroup, Label, Input} from 'reactstrap';
import InputField from './InputField';

class EventDetails extends React.Component<any, any>{
    constructor(props: any) {
        super(props);
        this.handleInputChange = this.handleInputChange.bind(this);
    }

    handleInputChange(event: any) {
        this.props.updateCurrentFieldWithValue(event.target.name, event.target.value);
    }

    render() {
        return (
            <Card>
                <CardHeader>Event Details</CardHeader>
                <CardBody>
                    <FormGroup row>
                        <Col xs={12} md={6}>
                            <InputField caption="Event Name" 
                                        field="eventName"
                                        value={this.props.current.eventName}
                                        fieldType="text"
                                        handleInputChange={this.handleInputChange} />
                        </Col>
                        <Col xs={12} md={6}>
                            <InputField caption="Event Date" 
                                        field="eventDate"
                                        value={this.props.current.eventDate}
                                        fieldType="date"
                                        handleInputChange={this.handleInputChange} />
                        </Col>
                    </FormGroup>
                </CardBody>
            </Card>
        )
    }
}

export default EventDetails;
