import * as React from 'react';
import InputField from './InputField';
import {FormGroup, Label, Input} from 'reactstrap';
import {Creatable as Creatable} from 'react-select';

class PartyCommittee extends React.Component<any, any> {

    constructor(props: any) {
        super(props);
        this.handleCommitteeChange = this.handleCommitteeChange.bind(this);
        this.state = {
            committee: [],
            whichOnes: null,
            showWhichInstitute: false
        }
    }

    componentDidMount() {
        fetch(this.props.source, { credentials: 'include' })
          .then(response => response.json())
          .then(json => {
                var whichOnes = [];
                for (var ii in json._embedded.committees) {
                  var elm = json._embedded.committees[ii]
                  if (elm.extraDetails) {
                      whichOnes.push(elm.name);
                  }
                }
                this.setState({
                  committee: json._embedded.committees,
                  whichOnes: whichOnes
                });
          });
    }

    handleCommitteeChange(key: any, val: any) {
        this.props.update(key, val);
        if (this.state.whichOnes.includes(val)) {
            this.props.showWhichInstitute(true);
        } else {
            this.props.showWhichInstitute(false);
        }
    }

    render() {
        return <InputField caption="Party Committee"
                           field="participantCommittee"
                           value={this.props.value}
                           fieldType="create"
                           handleInputChange={this.handleCommitteeChange}
                           visible={this.props.visible}
                           extra={this.props.extra}
                           options={this.state.committee.map(function(e: any, i: number) { 
                               return { value: e.name, label: e.name }; 
                           })
                } />
    }
}

export default PartyCommittee;
