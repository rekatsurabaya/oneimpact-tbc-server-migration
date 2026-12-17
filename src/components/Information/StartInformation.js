import React, { Component } from "react";
import * as _ from "lodash";
import PropTypes from "prop-types";
import { connect } from "react-redux";
import {withRouter} from "react-router-dom";
import {
  withStyles,
  makeStyles,
  withTheme,
} from "@material-ui/core/styles";
import Typography from "@material-ui/core/Typography";
import Box from "@material-ui/core/Box";
import Services from "../../api/api";
import imgUrl from "../../assets/images/imageUrl.js";
import { Trans } from "react-i18next";
import { Link } from "react-router-dom";
import Button from '@material-ui/core/Button';
import { setSelectedComponentObject } from '../../redux/actions/appActions';
import InfoIcon from '@material-ui/icons/Info';
import { getLsData } from "../../service/lsencryption";
import { logError } from "../../helpers/auth";
function TabPanel(props) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`full-width-tabpanel-${index}`}
      aria-labelledby={`full-width-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box p={3}>
          <Typography component={'span'}>{children}</Typography>
        </Box>
      )}
    </div>
  );
}

TabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.any.isRequired,
  value: PropTypes.any.isRequired,
};

function a11yProps(index) {
  return {
    id: `full-width-tab-${index}`,
    "aria-controls": `full-width-tabpanel-${index}`,
  };
}

const useStyles = makeStyles((theme) => ({
  root: {
    backgroundColor: theme.palette.background.paper,
    width: "100%",
  },
  list: {
    width: "100%",
    backgroundColor: theme.palette.background.paper,
  },
}));

class StartInformation extends Component {
  constructor(props) {
    super(props);
    this.state = {
      value: 0,
      list: [],
      contentList: [],
      orignalList: [],
      question: "",
      isLoading: true
    };
    this.handleChange = this.handleChange.bind(this);
    this.handleChangeIndex = this.handleChangeIndex.bind(this);
  }

  componentDidMount() {
    this.getData();
    console.log('kyr componentDidMount>>>', this.props)
    if(this.props.location.state) {
      this.setState({
        isLoading: true
      }, () => {
         //this.props.setSelectedComponentObject(this.props.location.state);
      })
    } else if(Object.keys(this.props.selectedComponentObj) && Object.keys(this.props.selectedComponentObj).length != 0) {
        this.setState({
           // list: this.props.selectedComponentObj.submenu
        })
    } else {
      this.props.history.push('/layout2');
    }
  }

  getData() {
    var params = {
        "communityId": this.props.communityuid,
        "contentId": 1,
        "languageId": 1,
        // "roleId": 23,
        // "userId": 90
        roleId: getLsData("obj").roleId,
        userId: getLsData("obj").userId,
      };
      console.log("getcontentList>>", params);
      Services.getRoleWiseContent(params).then((res) => {
        try{
          console.log(res.data.data);
          if (res.data.status == 200) {
            this.setState({
              // list: res.data.data
              question: res.data.data.contentList[0].shortDesc
            })
            this.setState({pageTitle: res.data.data.contentName})
            this.setState({ contentList: res.data.data.childs })
          }
        }catch(err){
          console.log("err::", err)
          var errorObj = {
            component: 'StartInformation',
            method: 'getData',
            error: err
          }
          logError(errorObj);
        }
      });
  };
  
  handleChange = (event, newValue) => {
    this.setState({
      value: newValue,
    });
  };

  handleChangeIndex = (index) => {
    this.setState({
      value: index,
    });
  };

  handleOnSearch = (e) => {
    console.log("handleOnSearch>>", e);
    let topicList = _.cloneDeep(this.state.orignalList);
    let filtered = [];
    filtered = topicList.filter(function (str) {
      let finalstring = str.contentList[0].shortDesc + str.contentName; 
      return (
        (removeSpacetoLowerCase(finalstring)).indexOf(
          removeSpacetoLowerCase(e)
        ) !== -1
      );
    });
    console.log("changeDate3>>", filtered);
    if (e && e.length == 0) {
      filtered = _.cloneDeep(this.state.orignalList);
    }
    this.setState({
      contentList: filtered,
    });
  };

  render() {
    const { classes, theme } = this.props;
    console.log('kyr>>', this.props);
    // const theme = useTheme();
    return (
      <div className="gk-page infostart_page">
        <div className="gridcontainer">
            <div>
            <div id="ziwrap_left">
            <input type="checkbox" name="zimenu" id="zimenu_left" ></input>
            <div id="zicircle">
            <a href=""><i className="icon-home"><img className="oneimpactlogoimg imgmiddle" src={imgUrl.infofirsticon} /></i></a>
            <a href=""><i className="icon-user"><img className="oneimpactlogoimg imgmiddle" src={imgUrl.infotwoicon} /></i></a>
            <a href=""><i className="icon-cogs"><img className="oneimpactlogoimg imgmiddle" src={imgUrl.infothreeicon} /></i></a>
            <a href=""><i className="icon-th"><img className="oneimpactlogoimg imgmiddle" src={imgUrl.infofouricon} /></i></a>
            
            </div>
            <label for="zimenu_left" id="zitrigger"><InfoIcon /></label>
            </div>
            </div>
            <div className="actiontext">
            <p className="">{this.state.question}</p>
            {/* <Grid container spacing={3} className="gridcontainer">
            <Grid item xs={12} className="text-center skipbtnholder zero">
              <div className="getstarted-btn-holder"> */}
                <Link to="/layout/informationMenu">
                  <Button
                    color="primary"
                    disableElevation
                    className="getstarted-btn animate__animated animate__backInUp animate__faster"
                  >
                    <Trans> {("Next")} </Trans>
                  </Button>
                </Link>
              </div>
            {/* </Grid>
            </Grid>
        </div> */}
        </div>
      </div>
    );
  }
}

StartInformation.propTypes = {
  classes: PropTypes.object.isRequired,
};

const mapStateToProps = (state) => {
  let { storeState } = state;
  return {
    communityuid: storeState.communityId,
    langId: storeState.langId,
    selectedComponentObj: storeState.componentObj
  };
};

const ThemeInformation = withTheme(StartInformation);
const FinalThemeInformation = withStyles(useStyles)(ThemeInformation);
const routeInformation = withRouter(FinalThemeInformation);
export default connect(mapStateToProps, {setSelectedComponentObject})(routeInformation);
