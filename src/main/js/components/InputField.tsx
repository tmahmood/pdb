import * as React from 'react';
import {Col, FormGroup, Label, Input, FormText, FormFeedback} from 'reactstrap';
import Select from 'react-select';
import {Creatable as Creatable} from 'react-select';
import {Async as Async} from 'react-select';
import {AsyncCreatable as AsyncCreatable} from 'react-select';


class InputField extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }

    render() {
        const props = {...this.props};
        if(props.visible != undefined) {
            if(props.visible == false) {
                return '';
            }
        }
        var parent: any = this;
        var selectProps = {
                    name: props.field, 
                    id: props.field,
                    clearable: props.clearable || false,
                    value: props.value || undefined,
                    onChange: (sopt:any) => {
                        props.handleInputChange(props.field, sopt.value, sopt);
                    },
                    options: props.options,
                    loadOptions: props.loadOptions
            };
        if(props.fieldType == 'select') {
            var field:any = <Select {...selectProps} />;
        } else if(props.fieldType == 'async') {
            var field:any = <Async {...selectProps} />;
        } else if(props.fieldType == 'asyncCreate') {
            var field:any = <AsyncCreatable {...selectProps} />
        } else if(this.props.fieldType == 'create') {
            var field:any = <Creatable {...selectProps} />
        } else {
            var valid:any = {};
            if (props.valid != undefined) {
                valid.valid = props.valid;
            }
            var field:any = <Input 
                               type={props.fieldType}
                               name={props.field}
                               id={props.field} 
                               onChange={props.handleInputChange}
                               value={props.value || undefined} 
                               {...valid} />
        }

        return <React.Fragment>
                <Col md={4} className="formLabel" xs={12}>
                    <Label for={this.props.field}>{this.props.caption}</Label>
                </Col>
                <Col md={8} xs={12}>
                        {field}
                        {this.props.feedback || 
                            <FormFeedback>{this.props.feedback}</FormFeedback>}
                        {this.props.hintText || 
                            <FormText>{this.props.hintText}</FormText>}
               </Col>
               </React.Fragment>
    }
}

export default InputField;


