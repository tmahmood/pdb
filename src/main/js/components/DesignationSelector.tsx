import * as React from 'react';
import {Button, FormGroup, Label, Input, Alert} from 'reactstrap';
import {Creatable as Creatable} from 'react-select';


class DesignationSelector extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
        this.handleDesignationSelected = this.handleDesignationSelected.bind(this);
        this.state = {
            designations: null
        }
    }

    componentDidMount() {
        fetch(this.props.apiLinks.designations, { credentials: 'include' })
          .then(response => response.json())
          .then(json => { 
              this.setState({ 
                  designations: json._embedded.designations.map(function(e: any, i: number) { 
                        return {value: e.name, label: e.name}; 
                  })
              }) 
          });
    }

    handleDesignationSelected(selectedOption:any) {
        var val = selectedOption.label;
        this.props.updateCurrentFieldWithValue('participantDesignation', val);
    }

    render() {
        return <FormGroup>
            <Label for="participantDesignation">Designation</Label>
            <Creatable name="participantDesignation" onChange={this.handleDesignationSelected} 
                    value={this.props.current.participantDesignation || ''} clearable={false}
                    options={this.state.designations}>
             </Creatable>
        </FormGroup>
    }

}
export default DesignationSelector;

