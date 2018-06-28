import * as React from 'react';
class UpazilaView extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
        this.setState({
            hasError: false
        });
    }

    public componentDidCatch(error:any, info:any) {
        // Display fallback UI
        this.setState({ hasError: true });
        // You can also log the error to an error reporting service
    }

    public render() {
        try {
            return this.props.locations !== null && this.props.locations[this.props.divisionId]
                       .locations[this.props.districtId]
                       .locations[this.props.upazilaId]
                       .name;
        } catch (TypeError) {
            return '-'
        }
    }
}

export default UpazilaView;

