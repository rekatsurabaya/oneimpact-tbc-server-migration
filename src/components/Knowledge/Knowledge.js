import React, { Component } from "react";
import { withTranslation } from "react-i18next";
import Services from "../../api/api";
import { connect } from "react-redux";
import Iframe from 'react-iframe'
import ReactPlayer from "react-player";
import Slider from "react-slick";
import Button from '@material-ui/core/Button';
import Accordion from "@material-ui/core/Accordion";
import AccordionDetails from "@material-ui/core/AccordionDetails";
import AccordionSummary from "@material-ui/core/AccordionSummary";
import Typography from "@material-ui/core/Typography";
import ExpandMoreIcon from "@material-ui/icons/ExpandMore";
import { removeSpacetoLowerCase } from '../../api/helper'
import OffileDb from '../../config/pouchDB';
import { gaLogEvent, gaLogScreen } from "../../helpers/analytics";
import WifiOffIcon from '@material-ui/icons/WifiOff';
import { getLsData } from "../../service/lsencryption";
import { logError } from "../../helpers/auth";
class Knowledge extends Component {
  constructor(props) {
    super(props);
    this.state = {
      knowledge: [],
      expanded: false,
      subExpanded: false,
      knowledgeAccordian: [],
      islikedflag: false,
      selectedAccordianObj: {},
      selectedIndex: null,
      newKnowArr: [],
      firstMount: true,
      isPlay: false,
      currentVideoSlide: 0,
      videoFlag: [],
      notificationAcc: false,
      notificationAccData: [],
      notifiParentData: []
      // communityId: '',
      // languageId: ''
    };
    this.nextClick = this.nextClick.bind(this);
    this.afterChange = this.afterChange.bind(this);
    this.onPlay = this.onPlay.bind(this);
    this.onPause = this.onPause.bind(this);
    this.syncOnlineData = this.syncOnlineData.bind(this);
  }

  componentDidMount() {
    OffileDb.setDatabase()
      var notiAcc = JSON.parse(sessionStorage.getItem("notiAccording"))
      this.setState({
        // communityId: this.props.communityuid,
        // languageId: this.props.langId,
      }, () => {
        this.getKnowledgeableDetail(this.props.parentKnowledgeObj);
      });
   
   if (notiAcc && this.props.parentKnowledgeObj.hasChild) {
      this.getContentHierearchy(this.props.parentKnowledgeObj)
    }
    let usageData = {
      'userId': getLsData("obj").userId,
      'module': 'Information',
      'communityId': this.props.communityuid
    }
    if(navigator.onLine){
      Services.saveUsageData(usageData).then((data) => {
        try{
          console.log("UsageData",data);
        }catch(err){
          console.log("err::", err)
          var errorObj = {
            component: 'Knowledge',
            method: 'ComponentDidMount',
            error: err
          }
          logError(errorObj);
        }
      });
    }
    gaLogScreen("Knowledge");
  }

  getKnowledgeableDetail(parentObj) {
    if(navigator.onLine) {
      this.getApiData(parentObj)
    }
    this.loadOfflineData(parentObj)
  }

  getContentHierearchy(parentObj) {
    var notiAcc = JSON.parse(sessionStorage.getItem("notiAccording"))
    if (navigator.onLine) {
      let params = {
        communityId: this.props.communityuid,
        contentId: parentObj.contentId,
        languageId: this.props.langId,
      };
      Services.getContentHierearchy(params).then((res) => {
        try {
          if (res.data.status == 200) {
            this.setState({
              notificationAcc: true,
              notificationAccData: res.data.data.childContents
            })
            this.getNotiApiData({contentId: notiAcc[notiAcc.length -2] })
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'Knowledge',
            method: 'getContentHierearchy',
            error: err
          }
          logError(errorObj);
        }
      });
    }
  }


  getNotiApiData(parentObj) {
    if (navigator.onLine) {
      let params = {
        communityId: this.props.communityuid,
        contentId: parentObj.contentId,
        languageId: this.props.langId,
        roleId: getLsData("obj").roleId,
        userId: getLsData("obj").userId,
      };
      let param = {
        communityId: this.props.communityuid,
        contentIds: [1,parentObj.contentId],
        userId: getLsData("obj").userId,
      }
      console.log("getContentLikeDataByUserId",param)
      Services.getContentLikeDataByUserId(param).then((res) => {
        try {
          if (res.data && res.data.status == 200) {
            var values = [];
            values.push(Object(res.data.data.contentLikeData))
            OffileDb.setData('getcontentlikedatabyuserid-' + parentObj.contentId, res.data.data.contentLikeData)
            let final = [];
            values.map((obj) => {
              let keysss = Object.keys(obj);
              keysss.map((o) => {
                if(o == this.props.langId){
                 final.push(obj[o])
                }
              } )
            })
            console.log("finalarr>>",final)
            final.map((object) => {
              let objjj = Object.keys(object);
              objjj.map((x) =>{
                if(x == parentObj.contentId){
                  console.log(x,parentObj.contentId,final[0][x])
                  this.setState({
                    islikedflag: final[0][x],
                    isLiked: this.state.islikedflag
                  })
                 }
              })
            }) 
            console.log('islikedflag::',this.state.islikedflag)        
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'Knowledge',
            method: 'getNotiApiData',
            error: err
          }
          logError(errorObj);
        }
      });
      Services.getRoleWiseContent(params,'slowinternet').then((res) => {
        try {
          if (res.data.status == 200) {
            this.setState({
              notifiParentData: res.data.data.childs,
            })
            this.scrollToBottom()
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'Knowledge',
            method: 'getNotiApiData',
            error: err
          }
          logError(errorObj);
        }
      });
    }
  }

  scrollToBottom(id) {
    var notiAcc = JSON.parse(sessionStorage.getItem("notiAccording"))
    setTimeout(function () {
      try {
        var element = document.getElementById('scrollablepost');
        var elementTo = document.getElementById("accordian-"+notiAcc[notiAcc.length - 1]);
        //console.log("element.scrollHeight - element.clientHeight", element.scrollHeight, element.clientHeight);
        //console.log("element.scrollHeight - element.clientHeight", elementTo.scrollHeight, elementTo.clientHeight);
        element.scrollTop = elementTo.offsetTop - 100;
      } catch (err) {
        console.log("err::", err);
        var errorObj = {
          component: 'Knowledge',
          method: 'scrollToBottom',
          error: err
        }
        logError(errorObj);
      }
    }, 100);
  }

  getApiData(parentObj) {
    console.log("parentObj::",parentObj)
    if (navigator.onLine) {
      let params = {
        communityId: this.props.communityuid,
        contentId: parentObj.contentId,
        languageId: this.props.langId,
        roleId: getLsData("obj").roleId,
        userId: getLsData("obj").userId,
      };
      var dbId = 'KnowledgeableDetail-' + parentObj.contentId;
      console.log("getKnowledgeableDetail getRoleWiseContent>>", params);
      let param = {
        communityId: this.props.communityuid,
        contentIds: [1,parentObj.contentId],
        userId: getLsData("obj").userId,
      }
      console.log("getContentLikeDataByUserId",param)
      Services.getContentLikeDataByUserId(param).then((res) => {
        try {
          if (res.data && res.data.status == 200) {
            var values = [];
            values.push(Object(res.data.data.contentLikeData))
            OffileDb.setData('getcontentlikedatabyuserid-' + parentObj.contentId, res.data.data.contentLikeData)
            let final = [];
            values.map((obj) => {
              let keysss = Object.keys(obj);
              keysss.map((o) => {
                if(o == this.props.langId){
                 final.push(obj[o])
                }
              } )
            })
            console.log("finalarr>>",final)
            final.map((object) => {
              let objjj = Object.keys(object);
              objjj.map((x) =>{
                if(x == parentObj.contentId){
                  console.log(x,parentObj.contentId,final[0][x])
                  this.setState({
                    islikedflag: final[0][x],
                    isLiked: this.state.islikedflag
                  })
                 }
              })
            }) 
            console.log('islikedflag::',this.state.islikedflag)        
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'Knowledge',
            method: 'getApiData',
            error: err
          }
          logError(errorObj);
        }
      });
      Services.getRoleWiseContent(params,'slowinternet').then((res) => {
        try {
          console.log("getKnowledgeableDetail getRoleWiseContent>>", res);
          if (res.data.status == 200) {
            if (this.state.firstMount) {
              this.setState(
                {
                  knowledge: res.data.data.childs,
                  newKnowArr: res.data.data.childs,
                  firstMount: false,
                },
                () => {
                  // this.setKnowledgableChildDetail(res.data.data);
                }
              );
            } else {
              this.setState(
                {
                  knowledge: res.data.data.childs,
                },
                () => {
                  this.setKnowledgableChildDetail(res.data.data);
                }
              );
            }
            OffileDb.setData(dbId, res.data.data)
          }
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'Knowledge',
            method: 'getApiData',
            error: err
          }
          logError(errorObj);
        }
      });
    }
  }

  loadOfflineData(parentObj) {
    var that = this
    var dbId = 'KnowledgeableDetail-' + parentObj.contentId;
    OffileDb.getData(dbId).then(function (result) {
      if (!result.status && result.status != 404) {
        if (that.state.firstMount) {
          that.setState(
            {
              knowledge: result.data.childs,
              newKnowArr: result.data.childs,
              firstMount: false,
            },
            () => {
              // this.setKnowledgableChildDetail(res.data.data);
            }
          );
        } else {
          that.setState(
            {
              knowledge: result.data.childs,
            },
            () => {
              that.setKnowledgableChildDetail(result.data);
            }
          );
        }
      } else {
        that.getApiData(parentObj)
      }
    });
    OffileDb.getData('getcontentlikedatabyuserid-' + parentObj.contentId).then(function (result) {
      console.log("getcontentlikedatabyuseriddata::", result);
      if (!result.status && result.status != 404) {
        try {
            var values = [];
            values.push(Object(result.data))
            console.log(values)
            let final = [];
            values.map((obj) => {
              let keysss = Object.keys(obj);
              keysss.map((o) => {
                if(o == that.props.langId){
                 final.push(obj[o])
                }
              } )
            })
            console.log("finalarr>>",final)
            final.map((object) => {
              let objjj = Object.keys(object);
              objjj.map((x) =>{
                if(x == parentObj.contentId){
                  console.log(x,parentObj.contentId,final[0][x])
                  that.setState({
                    islikedflag: final[0][x],
                    isLiked: that.state.islikedflag
                  })
                 }
              })
            }) 
            console.log('islikedflag::',that.state.islikedflag)        
          
        } catch (err) {
          console.log("err::", err)
          var errorObj = {
            component: 'Knowledge',
            method: 'loadOfflineData',
            error: err
          }
          logError(errorObj);
        }
      }
    });
  }

  iterateChild(parentobj, selectedAccordianObj) {
    let updatedchild = [];
    if (parentobj && parentobj.childs && parentobj.childs.length == 0) {
      parentobj.childs.map((childobj, index) => {
        if (childobj.contentId == selectedAccordianObj.contentobj.contentId) {
          updatedchild = Object.assign(childobj, { childs: childobj.childs });
        } else {
          this.iterateChild(childobj);
        }
      });
    }
    return updatedchild;
  }

  setKnowledgableChildDetail(childObj) {
    let updated = [...this.state.newKnowArr];
    let selectedAccordianObj = this.state.selectedAccordianObj;
    let selectedIndex = this.state.selectedIndex;

    updated.forEach((parentobj, parentIndex) => {
      if (Object.keys(selectedAccordianObj) && Object.keys(selectedAccordianObj).length == 0) {
        parentobj = Object.assign({}, { childs: childObj.childs });
        return;
      } else {
        if (parentobj.contentId == selectedAccordianObj.contentobj.contentId) {
          parentobj = Object.assign(parentobj, { childs: childObj.childs });
        } else {
          parentobj = this.iterateChild(parentobj, selectedAccordianObj);
          // if(parentobj.childs) {
          //   parentobj = this.iterateChild(parentobj, selectedAccordianObj)
          // } else {
          //   parentobj = Object.assign(parentobj, {childs: childObj.childs})
          // }
        }
      }
    });
    this.setState({
      newKnowArr: updated,
    });
  }

  handleOnClickAccordian(contentobj, index) {
    // if(!contentobj.hasChild) {
    //   return;
    // }
    //store the object of selected node and index
    sessionStorage.removeItem("notiAccording")
    try {
      gaLogEvent(contentobj.contentName, '', '');
      let usageData = {
        'userId': getLsData("obj").userId,
        'module': 'Information',
        'submodule': contentobj.contentName,
        'communityId': this.props.communityuid
      }
      if(navigator.onLine){
        Services.saveUsageData(usageData).then((data) => {
          try{
            console.log("UsageData",data);
          }catch(err){
            console.log("err::", err)
            var errorObj = {
              component: 'Knowledge',
              method: 'handleOnClickAccordian',
              error: err
            }
            logError(errorObj);
          }
        });
      }
    } catch (err) {
      console.log("err::", err);
      var errorObj = {
        component: 'Knowledge',
        method: 'handleOnClickAccordian',
        error: err
      }
      logError(errorObj);
    }
    this.setState(
      {
        notificationAcc: false,
        selectedAccordianObj: { contentobj: contentobj, selectedIndex: index },
      },
      () => {
        if (contentobj.hasChild) {
          console.log("contentobj", contentobj);
          this.getKnowledgeableDetail(contentobj);

        }
      }
    );
  }

  handleChange = (panel) => (event, isExpanded) => {
    this.setState({
      expanded: isExpanded ? panel : null,
    });
  };

  handleChangeSubExpand = (panel) => (event, isExpanded) => {
    this.setState({
      subExpanded: isExpanded ? panel : null,
    });
  };

  // renderAccordian() {
  //   let self = this;
  //   let knowledgeArr = [...this.state.knowledge];

  //   let knowledgeAccordian = [];
  //   knowledgeArr.map((knowledgeObj, index) => {
  //     knowledgeAccordian.push(
  //       <Accordian
  //         expandedobj={this.state.expanded}
  //         contentObj={knowledgeObj}
  //         selectedAccordian={(contentObj, event, newExpanded) =>
  //           this.handleChange(contentObj, event, newExpanded)
  //         }
  //       />
  //     );
  //   });

  //   return knowledgeAccordian;
  // }


  nextClick(e) {
    var arr = this.state.videoFlag
    arr[e] = false;
    this.setState({
      videoFlag: arr
    })
  }

  afterChange(current) {
    // console.log(current)
    //console.log(this.state.videoFlag)
    // this.setState({
    //   currentVideoSlide: current,
    //   isPlay:false
    // })
  }

  onPlay(key) {
    var arr = this.state.videoFlag
    arr[key] = true;
    // this.setState({
    //   videoFlag: arr
    // })
    //this.setState({isPlay: true})
  }


  onPause(key) {
    // var arr = this.state.videoFlag
    // arr[key] = false;
    // this.setState({
    //   videoFlag: arr
    // })
    //this.setState({isPlay: false})
  }

  getHttpsUrl(iconurl) {
    var spliurtl = iconurl.split("://")
    let myUrl = null;
    if(spliurtl){
      myUrl = spliurtl.length > 1 ? "https://" + spliurtl[1] : "https://" + spliurtl[0];
    }
    return myUrl;
  }

  openPdf(url) {
    console.log(url)
    window.open(url, '_system', 'location=no');
  }

  syncOnlineData(){
    this.componentDidMount();
  }

  renderKnowledgeAccordian() {
    let self = this;
    const { t } = this.props;
    // let knowledgeArr = [...this.state.knowledge];
    let knowledgeArr = [...this.state.newKnowArr];
    var compcolor  =  getLsData('componentbgcolor')

    let knowledgeAccordian = [];


    var settings = {
      dots: true,
      infinite: false,
      speed: 500,
      slidesToShow: 1,
      swipeToSlide: true,
      adaptiveHeight: true,
      slidesToScroll: 1,
      fade: false,
      beforeChange: this.nextClick,
      afterChange: this.afterChange,
    };

    if(navigator.onLine == false && knowledgeArr && knowledgeArr.length==0){
      return <div className="no-internet" onClick={this.syncOnlineData}>
      <div className="offline-icon"><WifiOffIcon /></div>
      <div className="offline-desc">{t("You are in offline mode")}</div>
    </div>
    }else{
    knowledgeArr.map((knowledgeObj, index) => {
      var htmlDoc = "";
      if (knowledgeObj && knowledgeObj.contentList && knowledgeObj.contentList.length !== 0) {
        if (knowledgeObj.contentList[0].description) {
          htmlDoc = knowledgeObj.contentList[0].description;
        } else if (knowledgeObj.contentList[0].shortDesc) {
          htmlDoc = knowledgeObj.contentList[0].shortDesc;
        }
      }
      knowledgeAccordian.push(
        <Accordion
          className="accordian-detail"
          key={knowledgeObj.contentName}
          expanded={self.state.expanded === knowledgeObj.contentName}
          onChange={self.handleChange(knowledgeObj.contentName)}
          onClick={() => this.handleOnClickAccordian(knowledgeObj, index)}
        >
          <AccordionSummary
            expandIcon={<ExpandMoreIcon />}
            aria-controls="panel1bh-content"
            id="panel1bh-header"
            className="gklistdetails-accordion-headerlink"
            style={{ background: compcolor}}
          >
            <Typography className="gklistdetails-accordion-header">
              {knowledgeObj.contentName}
            </Typography>
          </AccordionSummary>
          <AccordionDetails className="gklistdetails-summary">
            <Typography>
              <div className="gklistdetails-root">
                {knowledgeObj.contentList &&
                  knowledgeObj.contentList.length > 0 &&
                  knowledgeObj.contentList[0].infographics &&
                  knowledgeObj.contentList[0].infographics.video &&
                  knowledgeObj.contentList[0].infographics.video.length > 0 && (
                    <div className="text-center championvideobig championimge">
                      <Slider {...settings} className="slider">
                        {
                          knowledgeObj.contentList[0].infographics.video.map((url, key) => {
                            var controflg = knowledgeObj.contentList[0].infographics.video[key].includes('vimeo')
                            return (
                              <ReactPlayer
                                url={knowledgeObj.contentList[0].infographics.video[key]}
                                width={"100%"}
                                height={200}

                                style={{ marginTop: "0px" }}
                                playing={this.state.videoFlag[key]}
                                onPlay={() => this.onPlay(key)}
                                onPause={() => this.onPause(key)}
                                //onPlay={this.onPlay}
                                //onPause={this.onPause}
                                controls={controflg}
                              />
                              // <KnowledgeDetailVideo currentVideoSlide={this.state.currentVideoSlide == key} number={key} url={state.contentList[0].infographics.video[key]} playVid={this.state.isPlay}></KnowledgeDetailVideo>
                            )
                          }
                          )}
                      </Slider>
                    </div>
                  )
                }

                {knowledgeObj.contentList &&
                  knowledgeObj.contentList.length > 0 &&
                  knowledgeObj.contentList[0].infographics &&
                  knowledgeObj.contentList[0].infographics.image &&
                  knowledgeObj.contentList[0].infographics.image.length > 0 && (
                    <div className="text-center championvideobig championimge">
                      <Slider {...settings} className="slider">
                        {
                          knowledgeObj.contentList[0].infographics.image.map(
                            (url, key) => {
                              let iurl = this.getHttpsUrl(knowledgeObj.contentList[0].infographics.image[key])
                              return (<img src={iurl} className="" />)
                            }
                          )}
                      </Slider>
                    </div>
                  )
                }
                <div dangerouslySetInnerHTML={{ __html: htmlDoc }} />
                {knowledgeObj.contentList &&
                  knowledgeObj.contentList.length > 0 &&
                  knowledgeObj.contentList[0].infographics &&
                  Object.keys(knowledgeObj.contentList[0].infographics).length >
                  0 &&
                  knowledgeObj.contentList[0].infographics.pdf &&
                  knowledgeObj.contentList[0].infographics.pdf.length > 0 &&
                  knowledgeObj.contentList[0].infographics.pdf.map((pdf) => {
                    return (
                      window.cordova ?
                        <Button variant="contained" onClick={() => this.openPdf(pdf)}>{t('Open Pdf')}</Button> :
                        <Iframe url={pdf}
                          width={"100%"}
                          height="450px"
                          id={removeSpacetoLowerCase(knowledgeObj.contentName)}
                          className="myClassname"
                          display="initial"
                          position="relative" />
                    );
                  })}
                {knowledgeObj.childs && (
                  <Knowledge
                    {...this.props}
                    parentKnowledgeObj={knowledgeObj}
                  />
                )}
              </div>
            </Typography>
          </AccordionDetails >
        </Accordion >
      );
    });

    return knowledgeAccordian;
  }
  }


  renderNotifAccordian() {
    let self = this;
    const { t } = this.props;
    let notificationAccData = this.state.notificationAccData;
    var notiAcc = JSON.parse(sessionStorage.getItem("notiAccording"))
    return this.getChildAccoding(notificationAccData)
  }

  getChildAccoding(childContents) {
    let self = this;
    const { t } = this.props;
    var compcolor  =  getLsData('componentbgcolor')
    let knowledgeAccordian = [];
    let notifiParentData = this.state.notifiParentData;
    var settings = {
      dots: true,
      infinite: false,
      speed: 500,
      slidesToShow: 1,
      swipeToSlide: true,
      adaptiveHeight: true,
      slidesToScroll: 1,
      fade: false,
      beforeChange: this.nextClick,
      afterChange: this.afterChange,
    };
    var notiAcc = JSON.parse(sessionStorage.getItem("notiAccording"))
    childContents.map((knowledgeObj, index) => {
      var data  = notifiParentData.filter(obj => obj.contentId == knowledgeObj.contentId)
      if(data && data.length> 0){
        knowledgeObj['contentList']= data[0].contentList
        var htmlDoc = "";
        if (knowledgeObj && knowledgeObj.contentList && knowledgeObj.contentList.length !== 0) {
          if (knowledgeObj.contentList[0].description) {
            htmlDoc = knowledgeObj.contentList[0].description;
          } else if (knowledgeObj.contentList[0].shortDesc) {
            htmlDoc = knowledgeObj.contentList[0].shortDesc;
          }
        }
      }
      knowledgeAccordian.push(
        <Accordion
          className="accordian-detail"
          id={"accordian-"+knowledgeObj.contentId}
          key={knowledgeObj.contentName}
          expanded={notiAcc.includes(knowledgeObj.contentId)}
          onChange={self.handleChange(knowledgeObj.contentName)}
          onClick={() => this.handleOnClickAccordian(knowledgeObj, index)}
        >
          <AccordionSummary
            expandIcon={<ExpandMoreIcon />}
            aria-controls="panel1bh-content"
            id="panel1bh-header"
            className="gklistdetails-accordion-headerlink"
            style={{ background: compcolor }}
          >
            <Typography className="gklistdetails-accordion-header">
              {knowledgeObj.contentName}
            </Typography>
            </AccordionSummary>
            <AccordionDetails className="gklistdetails-summary">
      
            <Typography>
              <div className="gklistdetails-root">
              {knowledgeObj.contentList &&
                  knowledgeObj.contentList.length > 0 &&
                  knowledgeObj.contentList[0].infographics &&
                  knowledgeObj.contentList[0].infographics.video &&
                  knowledgeObj.contentList[0].infographics.video.length > 0 && (
                    <div className="text-center championvideobig championimge">
                      <Slider {...settings} className="slider">
                        {
                          knowledgeObj.contentList[0].infographics.video.map((url, key) => {
                            var controflg = knowledgeObj.contentList[0].infographics.video[key].includes('vimeo')
                            return (
                              <ReactPlayer
                                url={knowledgeObj.contentList[0].infographics.video[key]}
                                width={"100%"}
                                height={200}

                                style={{ marginTop: "0px" }}
                                playing={this.state.videoFlag[key]}
                                onPlay={() => this.onPlay(key)}
                                onPause={() => this.onPause(key)}
                                controls={controflg}
                              />
                            )
                          }
                          )}
                      </Slider>
                    </div>
                  )
                }

                {knowledgeObj.contentList &&
                  knowledgeObj.contentList.length > 0 &&
                  knowledgeObj.contentList[0].infographics &&
                  knowledgeObj.contentList[0].infographics.image &&
                  knowledgeObj.contentList[0].infographics.image.length > 0 && (
                    <div className="text-center championvideobig championimge">
                      <Slider {...settings} className="slider">
                        {
                          knowledgeObj.contentList[0].infographics.image.map(
                            (url, key) => {
                              let iurl = this.getHttpsUrl(knowledgeObj.contentList[0].infographics.image[key])
                              return (<img src={iurl} className="" />)
                            }
                          )}
                      </Slider>
                    </div>
                  )
                }
                <div dangerouslySetInnerHTML={{ __html: htmlDoc }} />
                {knowledgeObj.contentList &&
                  knowledgeObj.contentList.length > 0 &&
                  knowledgeObj.contentList[0].infographics &&
                  Object.keys(knowledgeObj.contentList[0].infographics).length >
                  0 &&
                  knowledgeObj.contentList[0].infographics.pdf &&
                  knowledgeObj.contentList[0].infographics.pdf.length > 0 &&
                  knowledgeObj.contentList[0].infographics.pdf.map((pdf) => {
                    return (
                      window.cordova ?
                        <Button variant="contained" onClick={() => this.openPdf(pdf)}>{t('Open Pdf')}</Button> :
                        <Iframe url={pdf}
                          width={"100%"}
                          height="450px"
                          id={removeSpacetoLowerCase(knowledgeObj.contentName)}
                          className="myClassname"
                          display="initial"
                          position="relative" />
                    );
                  })}
                {
                  notiAcc.includes(knowledgeObj.contentId) && knowledgeObj.childContents && (
                    this.getChildAccoding(knowledgeObj.childContents)
                  )
                }
              </div>
            </Typography>
          </AccordionDetails >
        </Accordion >
      );
    });
    return knowledgeAccordian;
  }

  renderSubDetailAccordian(knowledgeArr) {
    return knowledgeArr.map((knowledgeObj, index) => {
      var htmlDoc = "<div></div>";
      if (knowledgeObj.contentList[0].description) {
        htmlDoc = knowledgeObj.contentList[0].description;
      } else {
        htmlDoc = knowledgeObj.contentList[0].shortDesc;
      }
      return (
        <Accordion
          key={knowledgeObj.contentName}
          expanded={this.state.subExpanded === knowledgeObj.contentName}
          onChange={this.handleChangeSubExpand(knowledgeObj.contentName)}
          onClick={() => this.handleOnClickAccordian(knowledgeObj, index)}
        >
          <AccordionSummary
            expandIcon={<ExpandMoreIcon />}
            aria-controls="panel1bh-content"
            id="panel1bh-header"
            className="gklistsubdetails-accordion-headerlink"
          >
            <Typography className="gklistdetails-accordion-header">
              {knowledgeObj.contentName}
            </Typography>
          </AccordionSummary>
          <AccordionDetails className="gklistsubdetails-summary">
            <div dangerouslySetInnerHTML={{ __html: htmlDoc }} />
          </AccordionDetails>
        </Accordion>
      );
    });
  }

  render() {
    return (
      <div className="gklistdetails-root">
        {!this.state.notificationAcc ? this.renderKnowledgeAccordian() : this.renderNotifAccordian()}
      </div>
    );
  }
}

const mapStateToProps = (state) => {
  let { storeState } = state;
  return {
    communityuid: storeState.communityId,
    langId: storeState.langId,
    componentbgcolor: storeState.componentbgcolor
  };
};

let newKnowledge = withTranslation()(Knowledge);
export default connect(mapStateToProps, {})(newKnowledge);
