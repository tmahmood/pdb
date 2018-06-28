import * as React from 'react';
import { Alert } from 'reactstrap';

interface IEBState {
    hasError: boolean
    error?: any,
    errorInfo?: any
}

class ErrorBoundary extends React.Component<any, IEBState> {

    state:IEBState

    constructor(props: any) {
        super(props);
        this.state = {
            hasError: false
        }
    }

    public componentDidCatch(error:any, errorInfo:any) {
        // Catch errors in any components below and re-render with error message
        this.setState({
            error,
            errorInfo,
            hasError: true,
        });
        // You can also log error messages to an error reporting service here
    }

    public render() {
        if (this.state.errorInfo) {
          return (
            <Alert color="warning">
              <b>Error occured</b>
              <details style={{ whiteSpace: 'pre-wrap' }}>
                {this.state.error && this.state.error.toString()}
                <br />
                {this.state.errorInfo.componentStack}
              </details>
            </Alert>
          );
        }
        return this.props.children;
    }


}
export default ErrorBoundary;

