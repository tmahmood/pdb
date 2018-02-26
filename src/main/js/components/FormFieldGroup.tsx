import * as React from 'react';
import {Card, CardBody, CardHeader} from 'reactstrap';
import {Col, Row} from 'reactstrap';
import InputField from './InputField';


class FormFieldGroup extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }

    render() {
        var details: any = this.props.details;
        if (details.view) {
            return <Row>{details.view}</Row>;
        } else {
            return <Row><InputField {...details} handleInputChange={details.update} /></Row>
        }
    }
}
export default FormFieldGroup;

