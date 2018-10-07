import * as React from 'react';
import {Badge} from 'reactstrap';

const STATUS = [ ["danger", "Rejected"],
                 ["warning", "New"],
                 ["secondary", "Revised"],
                 ["primary", "WYC"],
                 ["info", "Team"],
                 ["success", "Final"], ];

class ApprovalStatus extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }

    public render() {
        const entry: any = STATUS[this.props.approvalStatus];
        return <Badge color={entry[0]}>{entry[1]}</Badge>
    }
}

export default ApprovalStatus;
