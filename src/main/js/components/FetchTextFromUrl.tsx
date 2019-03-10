import * as React from 'react';

type State = typeof initialState;
const initialState = {
    field: "",
    loading: false
};

class FetchTextFromUrl extends React.Component<any, State> {

    readonly state: any = initialState;

    public componentDidMount() {
        fetch(this.props.url)
            .then(response => response.json())
            .then(data => {
                this.setState({
                    field: this.props.fieldValue(data),
                    loading: false
                })
            })
            .catch(reason => {
                this.setState({
                    field: 'N/A',
                    loading: false
                });
            });
    }

    public render(): React.ReactNode {
        return this.state.field;
    }
}


export default FetchTextFromUrl;


