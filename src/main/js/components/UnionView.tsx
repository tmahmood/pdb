import * as React from 'react';

class UnionView extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }

    public render() {
        if (this.props.unions == null) {
            return '-';
        }
        if (this.props.unionId === 0 || this.props.unionId === null || this.props.unionId === undefined) {
            return "-";
        }
        return this.props.unions[this.props.upazilaId][this.props.unionId].name;
    }
}

export default UnionView;

