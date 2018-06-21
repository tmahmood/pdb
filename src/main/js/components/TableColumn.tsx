import * as React from 'react';

class TableColumn extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }

    public rejected() {
        if (!(this.props.id in this.props.rejected)) {
            return false;
        }
        return this.props.fieldName in this.props.rejected[this.props.id].rejected;
    }

    public render() {
        const rej:boolean = this.rejected();
        if (rej) {
            return <span className="error">{this.props.value|| ' '}</span>;
        }
        return <span>{this.props.value}</span>;
    }
}

export default TableColumn;

