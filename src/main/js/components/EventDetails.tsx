import * as React from 'react';
import {Card, CardBody, CardHeader} from 'reactstrap';
import {Col, FormGroup, Label, Input} from 'reactstrap';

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
                <CardHeader><h4>Event Details</h4></CardHeader>
                <CardBody>
                    <FormGroup row>
                        <Col xs={12} md={6}>
                            <Label for="eventName">Event Name</Label>
                            <Input type="text" name="eventName" id="eventName" 
                                   onChange={this.handleInputChange}
                                   value={this.props.current.eventName || undefined} />
                        </Col>
                        <Col xs={12} md={6}>
                            <Label for="eventDate">Event Date</Label>
                            <Input type="date" name="eventDate" id="eventDate"
                                   onChange={this.handleInputChange} 
                                   value={this.props.current.eventDate || undefined}/>
                        </Col>
                    </FormGroup>
                </CardBody>
            </Card>
        )
    }
}

export default EventDetails;
