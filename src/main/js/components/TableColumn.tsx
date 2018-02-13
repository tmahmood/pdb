import * as React from 'react';
import {Badge} from 'reactstrap';

class TableColumn extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }

    rejected() {
        if (!(this.props.id in this.props.rejected)) {
            return false;
        }
        return this.props.fieldName in this.props.rejected[this.props.id].rejected;
    }

    render() {
        var rej:boolean = this.rejected();
        if (rej) {
            return <span className="error">{this.props.value|| ' '}</span>;
        }
        return <span>{this.props.value}</span>;
    }
}

export default TableColumn;

