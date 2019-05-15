import * as React from 'react';

class TableColumn extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }


    public render() {
        if (this.props.value === undefined || this.props.value === '') {
            return <span className="mutedLabel">{'<n/a>'}</span>
        } else {
            return <span>{this.props.value}</span>;
        }
    }
}

export default TableColumn;

