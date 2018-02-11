import * as React from 'react';
import {Table, Input, Label, Button, ButtonGroup} from 'reactstrap';

class ApprovalToolBox extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
        var rejected:boolean = false;
        if(this.props.rejected != null) {
            rejected = this.props.caption in this.props.rejected ? true : false;
        }
        this.handleRejectButtonClick = this.handleRejectButtonClick.bind(this);
        this.state = {
            rejected: rejected
        }
    }

    handleRejectButtonClick(target:any) {
        this.setState({ rejected: !this.state.rejected });
        this.props.update(this.props.caption, `Check ${this.props.caption}`);
    }

    render(){
        var view:any = null;
        try {
            view = this.props.view ? this.props.view : this.props.whichField;
        } catch(TypeError) {
            view = this.props.whichField;
        }
        return <tr>
                   <th>{this.props.caption}</th>
                   <td>{view}</td>
                   {this.props.withAction ? <td className="action">
                        <Button onClick={this.handleRejectButtonClick} size="sm"
                                color={this.state.rejected ? "danger": "success"}>
                            <i className={this.state.rejected ? "fas fa-times" :
                                                                "fas fa-check"}></i>
                        </Button>
                      </td> : <td></td>}
               </tr>
    }
}
export default ApprovalToolBox;

