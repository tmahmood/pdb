import * as React from 'react';
import {FormGroup, Label, Input} from 'reactstrap';
import {Creatable as Creatable} from 'react-select';

class PartyMemberForm extends React.Component<any, any> {

    constructor(props: any) {
        super(props);
        this.handleFieldChanges = this.handleFieldChanges.bind(this);
        this.handleCommitteeChange = this.handleCommitteeChange.bind(this);
        this.state = {
            committee: [],
            whichOnes: null,
            showWhichInstitute: false
        }
    }

    componentDidMount() {
        fetch(this.props.apiLinks.committee, { credentials: 'include' })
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

    handleCommitteeChange(selectedOption: any) {
        var val = selectedOption.label;
        this.props.updateCurrentFieldWithValue('participantCommittee', val);
        if (this.state.whichOnes.includes(val)) {
            this.setState({ showWhichInstitute: true });
        }
    }

    handleFieldChanges(event: any) {
        this.props.updateCurrentFieldWithValue(event.target.name, event.target.value);
    }

    render() {
        return (
        <span>
            <FormGroup>
                <Label for="participantCommittee">Party Committee</Label>
                <Creatable name="participantCommittee" clearable={false}
                        value={this.props.current.participantCommittee || undefined}
                        onChange={this.handleCommitteeChange} options={this.state.committee.map(function(e: any, i: number) { 
                            return { value: e.name, label: e.name }; 
                           })
                    }>
                </Creatable>
            </FormGroup>
            {this.state.showWhichInstitute && 
            <FormGroup>
                <Label for="participantWhichCommittee">Which Committee</Label>
                <Input type="text" name="participantWhichCommittee" id="participantWhichCommittee" onChange={this.handleFieldChanges} />
            </FormGroup>}
        </span>);
    }
}

export default PartyMemberForm;
