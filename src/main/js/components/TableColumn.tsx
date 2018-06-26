import * as React from 'react';

class TableColumn extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }


public render() {
        return <span>{this.props.value}</span>;
    }
}

export default TableColumn;

