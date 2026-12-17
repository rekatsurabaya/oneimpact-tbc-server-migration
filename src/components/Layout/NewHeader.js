import React, { Component } from 'react';
import Grid from '@material-ui/core/Grid';
import AppBar from '@material-ui/core/AppBar';
import imgUrl from '../../assets/images/imageUrl.js';
class NewHeader extends Component {

  constructor(props) {
    super(props);
    this.state = {
      isLoading: false,
    }
  }

  render() {
    return (
      <>
        <AppBar position="static" className="secondary-header header">
          <Grid item xs={12} className="zero">
            <div className="homepageheaderdiv">
              <p className="zero text-center">
                <img className="oneimpactlogoimg" src={imgUrl.logo} />
              </p>
              <p className="getonboardedtext text-center">
                HOMEPAGE
            </p>
              <div className="custom-shape-divider-bottom-1599722124">
                <svg data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
                  <path d="M600,112.77C268.63,112.77,0,65.52,0,7.23V120H1200V7.23C1200,65.52,931.37,112.77,600,112.77Z" class="shape-fill"></path>
                </svg>
              </div>
            </div>
          </Grid>
        </AppBar>
      </>
    );
  }
}

export default NewHeader;