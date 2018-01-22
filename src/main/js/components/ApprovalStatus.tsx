import * as React from 'react';
import {Progress} from 'reactstrap';

const STATUS = [ ["danger", "Rejected"],
                 ["warning", "New"],
                 ["info", "Team"],
                 ["success", "Final"] ];

class ApprovalStatus extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }

    render() {
        var entry: any = STATUS[this.props.approvalStatus];
        return <Progress striped color={entry[0]}
                         value={(this.props.approvalStatus + 1) * 10}
                         max="40">{entry[1]}</Progress>
    }
}

export default ApprovalStatus;
