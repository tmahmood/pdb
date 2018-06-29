import * as React from 'react';

interface State {
    union?: any
}

class UnionView extends React.Component<any, State> {
    readonly state: State = {};

    componentWillMount() {
        if (this.props.unionId === 0 
            || this.props.unionId === null 
            || this.props.unionId === undefined) {
                this.setState({
                    union: null
                })
                return;
        }
        let url = this.props.apiLinks.unions + this.props.unionId;
        fetch(url, { credentials: 'include' })
            .then(response => response.json())
            .then(json => {
                this.setState({
                    union: json
                })
            });
    }

    public render() {
        return this.state.union ? this.state.union.name : ' - ';
    }
}

export default UnionView;

