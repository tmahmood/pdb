import * as React from 'react';
import {Button} from 'reactstrap';

class ApprovalToolBox extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
        this.handleRejectButtonClick = this.handleRejectButtonClick.bind(this);
    }

    public rejected() {
        if(this.props.rejected != null) {
            return this.props.whichField in this.props.rejected;
        }
        return false;
    }

    public handleRejectButtonClick(target:any) {
        this.props.updateRejectedRow(this.props.whichField, `Check ${this.props.caption}`);
    }

    public actionButtonDisabled() {
        const source = this.props.source;
        const hasRequiredRole = (elm: string) => {
            return ["ROLE_MANAGER", "ROLE_APPROVAL_STAGE_2", "ROLE_APPROVAL_STAGE_1"].indexOf(elm) >= 0
        };
        if (source.userDetails.roles.some(hasRequiredRole)) {
            return false;
        }
        return source.userDetails.roles.indexOf(source.roleName) < 0;

    }

    public render(){
        let view:any = null;
        if (this.props.view) {
            view = this.props.view;
        } else {
            view = this.props.source[this.props.whichField];
        }
        const color:string = this.rejected() ? "danger": "success";
        const icon:any = this.rejected() ? <i className="fas fa-times" /> : <i className="fas fa-check" />;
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
                   <td />}
               </tr>
    }
}
export default ApprovalToolBox;

