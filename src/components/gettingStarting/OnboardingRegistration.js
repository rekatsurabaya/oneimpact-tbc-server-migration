import React from "react";
import swal from "sweetalert";
import { withTranslation } from "react-i18next";
import { withStyles } from "@material-ui/core/styles";
import FormControl from "@material-ui/core/FormControl";
import Radio from "@material-ui/core/Radio";
import RadioGroup from "@material-ui/core/RadioGroup";
import ApiServices from "../../api/api";
import FormGroup from "@material-ui/core/FormGroup";
import FormControlLabel from "@material-ui/core/FormControlLabel";
import TextField from "@material-ui/core/TextField";
import { connect } from "react-redux";
import CheckboxQues from "./checkbox";
import Input from "@material-ui/core/Input";
import Popper from "@material-ui/core/Popper";
import MenuItem from '@material-ui/core/MenuItem';
import Select from '@material-ui/core/Select';
import Autocomplete from "@material-ui/lab/Autocomplete"
import {setLsData, getLsData, removeLsData}  from "../../service/lsencryption";
import { logError } from "../../helpers/auth";
import { Grid, NativeSelect } from "@material-ui/core";


const useStyles = (theme) => ({
  formControl: {
    margin: theme.spacing(1),
    minWidth: 120,
    width: "-webkit-fill-available",
  },
  selectEmpty: {
    marginTop: theme.spacing(2),
    backgroundColor: "rgba(0, 0, 0, .02)",
  },
});

class Registration extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      questionlist: [],
      getHospitalname: [],
      isLoading: false,
      values: this.props.values || null,
      showSlider: true,
      temp: false,
      animCssClasses: 'animate__animated animate__zoomIn animate__faster',
      value: '',
      phone: "",
    };
    this.inputChangevent = this.inputChangevent.bind(this);
    this.updatebottomsheet = this.updatebottomsheet.bind(this);
    this.handlechange = this.handlechange.bind(this);
    this.handleRegionchange = this.handleRegionchange.bind(this);
    this.getNearmeType = this.getNearmeType.bind(this);
    this.getFacilityType = this.getFacilityType.bind(this);
    this.getFacilityList = this.getFacilityList.bind(this);
    this.getRegionList = this.getRegionList.bind(this);

  }

  componentDidMount() {
    //console.log(this.props.question)
    // console.log("componentDidMount>", this.props);
    // setTimeout(() => {
    //   this.setState({
    //     showSlider: this.props.showSlider
    //   })
    // }, 1000);
    var that = this;
      that.getFacilityList();
      setLsData('countrycode', "Indonesia +62")
  }

  componentDidUpdate(prevProps) {
    if (prevProps.values != this.props.values) {
      this.setState({ value: this.props.values })
    }
  }

  // shouldComponentUpdate(nextPorps) {
  //   if (this.props.showSlider !== nextPorps.showSlider) {
  //     console.log("shouldComponentUpdate slider>>", nextPorps.showSlider, this.props.showSlider, nextPorps.animCssClasses);
  //     this.setState({
  //       animCssClasses: nextPorps.animCssClasses,
  //     });
  //     return true;
  //   }
  //   return false;
  // }

  static getDerivedStateFromProps(nextProps) {
    return {
      animCssClasses: nextProps.animCssClasses,
      showSlider: nextProps.showSlider
    }
  }

   //api call to fetch regionlist
   getRegionList() {
    let { communityuid } = { ...this.props };
    var param = {
      communityId: communityuid,
    };
    console.log("regionlistparams>>", param);
    if (navigator.onLine) {
      ApiServices.getRegionListForNearmeByCommunityId(param).then((res) => {
        try {
          console.log("getRegionListForNearmeByCommunityId", res);
          if (res.data && res.data != "null" && res.data.status == 200) {
            this.setState({
              getRegionName: res.data.data,
            });
          }
        } catch (err) {
          console.log("err::", err);
          var errorObj = {
            component: 'OnboardingRegistration',
            method: 'getRegionList',
            error: err
          }
          logError(errorObj);
        }
      });
    }
  }

  //to get facility list data
  getFacilityList() {
    let self = this;
    let arr = [];
    var commid = self.props.communityuid;
    // if (navigator.geolocation) {
    //   navigator.geolocation.getCurrentPosition(function (position) {
        // console.log("position:", position);
        // arr = [position.coords.latitude, position.coords.longitude];
        // console.log("arr::", arr);
        var param = {
          communityId: commid,
          region: self.state.regionvalue,
        };
        console.log("nearmesearchparams::", param);
        if (navigator.onLine) {
          ApiServices.getNearmeByCommunityId(param).then((res) => {
            try {
              console.log("getNearmeByCommunityId", res);
              if (res.data && res.data != "null" && res.data.status == 200) {
                self.setState({
                  getHospitalname: res.data.data,
                });
                console.log("state>>>", self.state);
                }
              } catch (err) {
                  console.log("err::", err);
                  var errorObj = {
                    component: 'OnboardingRegistration',
                    method: 'getFacilityList',
                    error: err
                  }
                  logError(errorObj);
              }
          });
        }
    //   });
    // }
  }


  renderQuestion() {
    var element = this.props.question;
    const { templateID } = this.props;
    var quslist = [];
    return (
      <div id={element.questionId}>
        <p className={templateID == 1 ? "text-left fw-500" : ""}>
          {element.title}
          {element.isMandatory && <sup className="text-red">*</sup>}
        </p>
        <FormControl component="fieldset">
          {this.getQuestionType(element)}
        </FormControl>
      </div>
    );
  }

  getQuestionType(element) {
    console.log("element type", element);
    switch (element.type.toLowerCase()) {
      case "number":
        return this.getPhoneNum(element);
      case "date":
        return this.getDateType(element);
      case "datetime":
        return this.getTimeType(element);
      case "freetext":
        return this.getTextType(element);
      case "text":
        return this.getTextType(element);
      case "dropdown":
        return this.getSelectType(element);
      case "nearme":
        return this.getNearmeType(element);
      case "facility":
        return this.getFacilityType(element);
      case "radio":
        return this.getRadioType(element);
      case "checkbox":
        return this.getCheckboxType(element);
    }
  }

  inputChangevent(id, evt) {
    console.log("event value", evt.target.value);
    this.setState({ value: evt.target.value })
    this.props.updateCompletionPer(id, evt.target.value, evt.target.type);
  }

    //getnearmetype handlechange
    handlechange(id, event, value) {
      try {
        this.setState({ values: value });
        console.log("selectedHospitaldetails::", value);
        if (value) {
          setLsData("hospitalname", value.name ? value.name : "");
          setLsData("hospitalid", value.id ? value.id : 0);
          setLsData(
            "hospitaladdress",
            value.address ? value.address : ""
          );
        }
        if (this.props.nearmeflag == false) {
          this.props.updatebottomsheet(true);
          this.props.nearmeDet(value);
        }
        if (id && value && event.target) {
          this.props.updateCompletionPer(id, value.name, event.target.type);
        }
      } catch (err) {
        console.log(err);
        var errorObj = {
          component: 'OnboardingRegistration',
          method: 'handlechange',
          error: err
        }
        logError(errorObj);
      }
    }
  
    //getfacilitytype handlechange
    handleRegionchange(id, event, value) {
      console.log("selectedregion::", value);
      try {
        this.setState({ values: value });
        // this.getFacilityList(value);
        if (this.props.nearmeflag == false) {
          this.props.updatebottomsheet(true);
          this.props.nearmeFacilityDet(value);
        }
        if (id && value && event.target) {
          this.props.updateCompletionPer(id, value, event.target.type);
        }
      } catch (err) {
        console.log(err);
        var errorObj = {
          component: 'OnboardingRegistration',
          method: 'handleRegionchange',
          error: err
        }
        logError(errorObj);
      }
    }
  
    updatebottomsheet() {
      if(navigator.onLine){
        console.log("opem");
        this.props.updatebottomsheet(false);
      }else{
        swal({
          title: "Cannot Submit in offline mode",
          icon: "error",
          button: "ok",
        }).then(() => {});
      }
    }

    //to display regions list
    getFacilityType(element) {
      try {
        const PopperMy = function (props) {
          return (
            <Popper {...props} style={styles.popper} placement="bottom-start" />
          );
        };
        const styles = (theme) => ({
          popper: {
            width: "fit-content",
          },
        });
        let regioname = [];
        if (this.props.regionarr) {
          regioname = this.props.regionarr;
        }
        console.log("regionnamee::", regioname);
        const { t } = this.props;
        return (
          <div className="textboxholder .MuiFormControl-root">
            <FormControl>
              <Autocomplete
                labelId="demo-simple-select-label"
                id="demo-simple-select"
                PopperComponent={PopperMy}
                options={this.props.regionarr}
                name={element.questionId}
                value={regioname.name}
                onChange={(event, value) => {
                  this.handleRegionchange(element.questionId, event, value);
                }}
                getOptionLabel={(option) => option}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    placeholder={t("Please select an option")}
                    name={element.questionId}
                    value={regioname.name}
                    onClick={() => this.updatebottomsheet()}
                  ></TextField>
                )}
              />
            </FormControl>
          </div>
        );
      } catch (err) {
        console.log(err);
        var errorObj = {
          component: 'OnboardingRegistration',
          method: 'getFacilityType',
          error: err
        }
        logError(errorObj);
      }
    }

    getNearmeType(element){
      var that = this;
      const PopperMy = function (props) {
        return (
          <Popper {...props} style={styles.popper} placement="bottom-start" />
        );
      };
      const styles = (theme) => ({
        popper: {
          width: "fit-content",
        },
      });
      // let hospitaldetails = [];
      // if (this.props.hospitalarr) {
      //   hospitaldetails = this.props.hospitalarr;
      // }
      // console.log("hospitalList::", hospitaldetails);
      // let hospitalname = hospitaldetails.name;
      console.log("Hospital List",that.state.getHospitalname)
      const { t } = this.props;
      return (
        <div className="textboxholder .MuiFormControl-root">
        <FormControl>
          <Autocomplete
            labelId="demo-simple-select-label"
            id="demo-simple-select"
            PopperComponent={PopperMy}
            options={this.state.getHospitalname}
            value={this.state.values}
            name={element.questionId}
            onChange={(event, value) => {
              this.handlechange(element.questionId, event, value);
            }}
            getOptionLabel={(option) => 
              option.name ? option.name : this.state.values
            }
            renderInput={(params) => (
              <TextField
                {...params}
                placeholder={t("Please select an option")}
                value={this.state.values}
                name={element.questionId}
                onClick={() => this.updatebottomsheet()}
              ></TextField>
            )}
          />
        </FormControl>
      </div>
      )
    }

    
    

    phoneChange = (event) => {
      this.setState({phone : event.target.value})
      setLsData('countrycode', event.target.value)
      console.log("country code set", getLsData('countrycode'));
    }

    getPhoneNum(element) {
      console.log("value>>>", element);
      const {templateID} = this.props;
      console.log("country code initial", getLsData('countrycode'));
      return (
        <div>
          <Grid container spacing={2} className="country-code">
            <Grid item xs={4}>
            <NativeSelect
            className="pl-5px"
              value={this.state.phone}
              onChange={(e) => this.phoneChange(e)}
            
            >
              <option className="country-option">Indonesia +62</option>
              <option className="country-option">India +91</option>
            </NativeSelect>
            </Grid>
            <Grid item xs={8}>
              <TextField
                value={element.value}
                name={element.questionId}
                placeholder="Please enter number"
                onChange={(evt) => this.inputChangevent(element.questionId, evt)}
                inputProps={{maxLength: 10}}
              ></TextField>
            </Grid>
          </Grid>
        </div>
      );
    }

  getTextType(element) {
    console.log("value>>>", element);
    const {templateID} = this.props;
    let name = element.name.toLowerCase()
    let qtype = element.title.toLowerCase()
    let maxLength = qtype == 'age' ? 3 : (name == 'phone number' ? 10 : 1000);
    let type = name == 'age' ? 'number' : (name == 'phone number' ? 'number' : 'text')
    return (
      <TextField
        type={element.type.toLowerCase()}
        value={element.value}
        className={templateID == 1 ? "textfieldwrap Regselect" : "textfieldwrap Regselect2"}
        multiline
        // rows={2}
        maxRows={Infinity}
        name={element.questionId}
        inputProps={{ maxLength: maxLength }}
        onChange={(evt) => this.inputChangevent(element.questionId, evt)}
      />
    );
  }

  getDropDownType(element) {
    let options = Object.keys(element.optionMap);

    return (
      <Select
        labelId="demo-simple-select-label"
        id="demo-simple-select"
        value={this.state.selecval}
        onChange={this.handleselectChange}
        name={element.id}
      >
        {
          options.map((o, i) => {
            return <MenuItem value={o}>{element.optionMap[o]}</MenuItem>
          })
        }
      </Select>
    )
  }

  getDateType(element) {
    return (
      <TextField
        type="date"
        value={element.value}
        name={element.questionId}
        onBlur={(evt) => this.inputChangevent(element.questionId, evt)}
      />
    );
  }

  getTimeType(element) {
    return (
      <TextField
        type="time"
        value={element.value}
        name={element.questionId}
        onBlur={(evt) => this.inputChangevent(element.questionId, evt)}
      />
    );
  }

  getSelectType(element) {
    const { t } = this.props;
    var radiobuttons = [];
    let options = Object.keys(element.optionMap);
    return <div className="Regselect"><Select
      id="demo-mutiple-name"
      name={element.questionId}
      value={this.state.value}
      input={<Input className="Regiinput"/>}
      displayEmpty
      onChange={(evt)=>this.inputChangevent(element.questionId,evt)}
    >
      <MenuItem className="Regdropdown" value="">
            <em style={{fontStyle: 'normal'}}>{t('Please select an option')}</em>
          </MenuItem>
      {
        options.map((o) => (
          <MenuItem className="Regdropdown" key={o} value={o}>
            {element.optionMap[o]}
          </MenuItem>
        ))
      }
    </Select></div>

  }
  getRadioType(element) {
    var radiobuttons = [];
    Object.entries(element.optionMap).forEach(entry => {
      const [key, value] = entry;
      radiobuttons.push(
        <FormControlLabel
          key={key}
          id={key}
          value={key}
          control={<Radio name={element.questionId} />}
          label={value}
          onClick={(evt) => this.inputChangevent(element.questionId, evt)}
        />
      );
    })
    return <RadioGroup value={this.state.value} name={element.name}>{radiobuttons}</RadioGroup>;
  }

  getSelectType(element) {
    const {t}=this.props;
    var radiobuttons = [];
    let options = Object.keys(element.optionMap);
    console.log("options::",options)
    let valuee = options.map((o) =>element.optionMap[o])
    let optionss =  options.map((o) => (
            <MenuItem key={o} value={o}>
              {element.optionMap[o]}
            </MenuItem>
          ))
    console.log("valuee::",valuee)
    console.log("optionss::",optionss)
    return (
    <div className="Regselect">
      <Select
      id="demo-mutiple-name"
      name={element.questionId}
      value={this.state.value}
      input={<Input />}
      displayEmpty
      onChange={(evt)=>this.inputChangevent(element.questionId,evt)}
    >
      <MenuItem value="" className="Regdropdown">
            <em style={{fontStyle:'normal'}}>{t("Please select an option")}</em>
          </MenuItem>
      {
        options.map((o) => (
          <MenuItem key={o} value={o} className="Regdropdown">
            {element.optionMap[o]}
          </MenuItem>
        ))
      }
    </Select>
    </div>
    // <FormControl fullWidth>
    // <Autocomplete
    //   labelId="demo-simple-select-label"
    //   id="demo-simple-select"
    //   name={element.questionId}
    //   value={valuee.name}
    //   input={<Input />}
    //   displayEmpty
    //   options = {valuee}
    //   getOptionLabel={(option) => option}
    //   renderInput={(params) => 
    //     <TextField 
    //       {...params} 
    //       label= {t("Please select an option")}  
    //       name = {element.questionId}
    //       value = {valuee.name}  
    //       >
    //     </TextField>       
    //   } 
    //   onChange={(evt)=>this.inputChangevent(element.questionId,evt)}
    // >
    //   {/* <MenuItem value="">
    //         <em style={{fontStyle:'normal'}}>{t("Please select an option")}</em>
    //       </MenuItem>
    //   {
    //     options.map((o) => (
    //       <MenuItem key={o} value={o}>
    //         {element.optionMap[o]}
    //       </MenuItem>
    //     ))
    //   } */}
    // </Autocomplete>
    // </FormControl>
    )
  }

  getCheckboxType(element) {
    var radiobuttons = [];
    Object.entries(element.optionMap).forEach(entry => {
      const [key, value] = entry;
      let checked = element.response && element.response.includes(key) ? true : false;
      radiobuttons.push(
        <CheckboxQues
          key={key}
          value={key}
          checkedFalg={checked}
          name={element.questionId}
          label={value}
          element={element}
          inputChangevent={this.inputChangevent}
        >
        </CheckboxQues>
        // <FormControlLabel
        // checked={checked}
        //   key={key}
        //   id={key}
        //   value={key}
        //   control={<Checkbox name={element.questionId} />}
        //   label={value}
        //   onClick={(evt) => this.inputChangevent(element.questionId, evt)}
        // />
      );
    })
    return <FormGroup>{radiobuttons}</FormGroup>;
  }

  render() {
    const { classes } = this.props;
    const { t } = this.props;
    if (this.props.question) {
      return (
        <>
          {/* {JSON.stringify(this.props.showSlider)} */}
          {this.renderQuestion()}
        </>
      );
    }
    return null;
  }
}

const mapStateToProps = state => {
  let { storeState } = state;
  return {
    templateID: getLsData('templateID') != null ? getLsData('templateID') : storeState.templateID,
    communityuid: storeState.communityId,
    langId: storeState.langId,
  };
}

export default withStyles(useStyles)(connect(mapStateToProps, { })(withTranslation()(Registration)))
//export default withStyles(useStyles)(withTranslation()(Registration));