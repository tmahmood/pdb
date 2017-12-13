import * as React from 'react';
import {Col, FormGroup, Label, Input, FormFeedback } from 'reactstrap';
import {Row, Card, CardBody, CardHeader, FormText} from 'reactstrap';

class User extends React.Component<any, any> {

    render() {
        return (
            <div>
                {this.props.authenticated || 
                <span>
                    <h4>Login</h4>
                    <FormGroup>
                        <Label for="empName">Name</Label>
                        <Input type="text" name="empName" id="empName" onChange={this.state.handleNameChange} />
                    </FormGroup>
                    <FormGroup>
                        <Label for="empPassword">Password</Label>
                        <Input type="text" name="empPassword" id="empPassword" onChange={this.state.handlePasswordChange} />
                    </FormGroup>
                </span>
                }
            </div>
        );
    }
}

export default User;
