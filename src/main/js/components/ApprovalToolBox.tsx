import * as React from 'react';
import {Table, Input, Label, Button, ButtonGroup} from 'reactstrap';

class ApprovalToolBox extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
        this.handleRejectButtonClick = this.handleRejectButtonClick.bind(this);
    }

    rejected() {
        if(this.props.rejected != null) {
            return this.props.whichField in this.props.rejected;
        }
        return false;
    }

    handleRejectButtonClick(target:any) {
        this.props.updateRejectedRow(this.props.whichField, `Check ${this.props.caption}`);
    }

    actionButtonDisabled() {
        const source = this.props.source;
        if(source.userDetails.roles.indexOf("ROLE_MANAGER") >= 0) {
            return false;
        }
        if (source.userDetails.roles.indexOf(source.roleName) >= 0) {
            return false;
        } 
        return true;
    }

    render(){
        var view:any = null;
        if (this.props.view) {
            view = this.props.view;
        } else {
            view = this.props.source[this.props.whichField];
        }
        var color:string = this.rejected() ? "danger": "success";
        var icon:any = this.rejected() ? <i className="fas fa-times" /> : <i className="fas fa-check" />;
        return <tr>
                   <th>{this.props.caption}</th>
                   <td>{view}</td>
                   {this.props.withAction ? 
                   <td className="action">
                        <Button onClick={this.handleRejectButtonClick} size="sm" disabled={this.actionButtonDisabled()}
                                color={color} key={'reject_' + this.props.whichField}>
                            {icon}
                        </Button>
                   </td> : 
                   <td></td>}
               </tr>
    }
}
export default ApprovalToolBox;

