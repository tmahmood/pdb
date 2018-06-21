import * as React from 'react';

class DivisionView extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }

    public render() {
        return this.props.divisionId !== null 
             && this.props.locations !== null 
             && this.props.locations[this.props.divisionId].name
    }
}
export default DivisionView;
